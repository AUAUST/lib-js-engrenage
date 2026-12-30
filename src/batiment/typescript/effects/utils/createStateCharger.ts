import type { Scope, SourceCode } from "eslint";

import { every, last, some } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import {
  freshTypes,
  reassignableKinds,
  stateUnits,
  typeNodeTypes,
  wrapperTypes,
} from "#batiment/typescript/effects/constants";
import { isHidden } from "#batiment/typescript/effects/utils/isHidden.ts";
import { isWritten } from "#batiment/typescript/effects/utils/isWritten.ts";
import { runnerOf } from "#batiment/typescript/effects/utils/runnerOf.ts";
import { runsWithin } from "#batiment/typescript/effects/utils/runsWithin.ts";
import { stateOfReceiver } from "#batiment/typescript/effects/utils/stateOfReceiver.ts";
import { unwrapExpression } from "#batiment/typescript/effects/utils/unwrapExpression.ts";
import type { EffectState } from "#batiment/effects";
import type {
  PendingCharge,
  SyntaxNode,
} from "#batiment/typescript/effects/types";

const namedRootTypes: ReadonlySet<string> = new Set([
  "Identifier",
  "ThisExpression",
  "Super",
  "MetaProperty",
]);

const unitScopeTypes: ReadonlySet<string> = new Set(["module", "global"]);

const exportTypes: ReadonlySet<string> = new Set([
  "ExportNamedDeclaration",
  "ExportDefaultDeclaration",
  "ExportSpecifier",
]);

/**
 * The root a write's state belongs to: a variable, `null` for a free name,
 * or a `this` expression.
 */
type StateRoot = { variable: Scope.Variable | null } | { receiver: SyntaxNode };

/**
 * Collects what `receiver` and `member` get; `charge` passes to `append` each
 * state write's charge by owner, each `let` or `var` read's by declarer; a
 * `mutates` member call writes its holder.
 */
export function createStateCharger({
  sourceCode,
  mutates,
  append,
}: {
  sourceCode: SourceCode;
  mutates(member: SyntaxNode): boolean;
  append(runner: SyntaxNode | undefined, pending: PendingCharge): void;
}) {
  const receivers: SyntaxNode[] = [];
  const expressions: SyntaxNode[] = [];
  const references = new Map<object, Scope.Reference>();

  function chainOf(node: SyntaxNode): SyntaxNode[] {
    return [...sourceCode.getAncestors(node), node];
  }

  function runnerOfScope(scope: Scope.Scope): SyntaxNode | undefined {
    if (unitScopeTypes.has(scope.type)) {
      return;
    }

    const { block } = scope;

    return runnerOf(
      block.type === "FunctionDeclaration" ||
        block.type === "FunctionExpression" ||
        block.type === "ArrowFunctionExpression"
        ? [...chainOf(block), block.body]
        : chainOf(block),
    );
  }

  function isExported(variable: Scope.Variable): boolean {
    return (
      some(variable.defs, (definition) => {
        const declaration = definition.type === "Variable"
          ? definition.parent
          : definition.node;

        return exportTypes.has(
          last(sourceCode.getAncestors(declaration))?.type ?? "",
        );
      }) ||
      some(variable.references, ({ identifier }) => {
        return (
          identifier.type === "Identifier" &&
          exportTypes.has(last(sourceCode.getAncestors(identifier))?.type ?? "")
        );
      })
    );
  }

  /**
   * Who owns `variable` as `runner` sees it: a local function that runs only
   * inside its declarer's invocations owns what its declarer owns.
   */
  function stateOfVariable(
    variable: Scope.Variable | null,
    runner: SyntaxNode | undefined,
    reached: boolean,
  ): EffectState {
    if (
      variable === null ||
      (variable.scope.type === "global" &&
        every(variable.defs, ({ type }) => {
          return type === "ImplicitGlobalVariable";
        })) ||
      some(variable.defs, ({ type }) => type === "ImportBinding")
    ) {
      return "external";
    }

    const { variableScope } = variable.scope;

    if (unitScopeTypes.has(variableScope.type)) {
      return isExported(variable) ? "unit-shared" : "unit-private";
    }

    const owner = runnerOfScope(variableScope);

    if (
      owner !== runner &&
      (owner === undefined ||
        !runsWithin({
          sourceCode,
          runner,
          owner,
        }))
    ) {
      return "closure";
    }

    const [definition] = variable.defs;

    return reached &&
      (definition === undefined ||
        definition.type === "Parameter" ||
        definition.type === "CatchClause")
      ? "received"
      : "own";
  }

  function pathRoot(expression: SyntaxNode): SyntaxNode | undefined {
    let node = unwrapExpression(expression);

    while (
      node.type === "MemberExpression" &&
      (!node.computed || node.property.type === "Literal")
    ) {
      node = unwrapExpression(node.object);
    }

    return node.type === "Identifier" || node.type === "ThisExpression"
      ? node
      : undefined;
  }

  function aliasedOf(variable: Scope.Variable): SyntaxNode | undefined {
    const [definition, ...others] = variable.defs;

    if (
      definition?.type !== "Variable" ||
      others.length > 0 ||
      definition.parent.kind !== "const"
    ) {
      return;
    }

    const declarator = definition.node;

    const leaf = sourceCode
      .getAncestors(definition.name)
      .slice(sourceCode.getAncestors(declarator).length + 1);

    if (
      some(leaf, ({ type }) => {
        return type === "AssignmentPattern" || type === "RestElement";
      })
    ) {
      return;
    }

    if (declarator.init != null) {
      return pathRoot(declarator.init);
    }

    const loop = last(sourceCode.getAncestors(definition.parent));

    return (loop?.type === "ForOfStatement" ||
      loop?.type === "ForInStatement") &&
      loop.left === definition.parent
      ? pathRoot(loop.right)
      : undefined;
  }

  /**
   * The root whose state a member write through `variable` changes, following
   * `const` aliases and loop variables to the expression they take values from.
   */
  function rootOf(variable: Scope.Variable | null): StateRoot {
    const seen = new Set<Scope.Variable>();

    let root: Scope.Variable | null = variable;

    while (root !== null && addIfAbsent(seen, root)) {
      const aliased = aliasedOf(root);

      if (aliased === undefined) {
        break;
      }

      if (aliased.type === "ThisExpression") {
        return { receiver: aliased };
      }

      const reference = references.get(aliased);

      if (reference === undefined) {
        break;
      }

      root = reference.resolved;
    }

    return { variable: root };
  }

  /**
   * Charges as foreign state, hinted `hidden`, a write through an own variable
   * whose value a call or reassignment hides, or to an unnamed expression's
   * member; a fresh value's charges nothing.
   */
  function chargeWrite(
    node: SyntaxNode,
    origin: Scope.Variable | null | "receiver" | "expression",
  ) {
    const ancestors = sourceCode.getAncestors(node);

    let site = node;
    let reached = false;

    for (let index = ancestors.length - 1; index >= 0; index -= 1) {
      const parent = ancestors[index];

      if (parent === undefined) {
        return;
      }

      const call = ancestors[index - 1];

      if (
        parent.type === "MemberExpression" &&
        parent.object === site &&
        call?.type === "CallExpression" &&
        call.callee === parent &&
        mutates(parent)
      ) {
        reached = true;

        break;
      }

      if (parent.type === "MemberExpression" && parent.object === site) {
        reached = true;
      } else if (!wrapperTypes.has(parent.type)) {
        if (!isWritten([...ancestors.slice(0, index + 1), site])) {
          return;
        }

        break;
      }

      site = parent;
    }

    const runner = runnerOf([...ancestors, node]);

    if (origin === "expression") {
      return void append(runner, {
        node: site,
        operation: "write",
        sideEffect: false,
        hint: "hidden",
        binding: sourceCode.getText(site),
        unit: `the value \`${sourceCode.getText(node)}\` gives`,
        target: { state: "external" },
      });
    }

    const root = origin === "receiver"
      ? { receiver: node }
      : reached
        ? rootOf(origin)
        : { variable: origin };

    const state = "receiver" in root
      ? stateOfReceiver(chainOf(root.receiver))
      : stateOfVariable(root.variable, runner, reached);

    const hidden = (
      reached &&
      state === "own" &&
      "variable" in root &&
      root.variable !== null &&
      isHidden(root.variable)
    )
      ? root.variable
      : undefined;

    append(runner, {
      node: site,
      operation: "write",
      sideEffect: false,
      hint: hidden === undefined ? undefined : "hidden",
      binding: sourceCode.getText(site),
      unit: hidden === undefined
        ? stateUnits[state]
        : `the value \`${hidden.name}\` holds`,
      target: { state: hidden === undefined ? state : "external" },
    });
  }

  function chargeRead(
    reference: Scope.Reference,
    identifier: SyntaxNode,
    name: string,
  ) {
    const { resolved } = reference;

    if (
      resolved === null ||
      !reference.isRead() ||
      !some(resolved.defs, (definition) => {
        return (
          definition.type === "Variable" &&
          reassignableKinds.has(definition.parent.kind)
        );
      })
    ) {
      return;
    }

    const runner = runnerOf(chainOf(identifier));
    const state = stateOfVariable(resolved, runner, false);

    append(runner, {
      node: identifier,
      operation: "read",
      sideEffect: false,
      hint: undefined,
      binding: name,
      unit: stateUnits[state],
      target: { state },
    });
  }

  function receiver(node: SyntaxNode) {
    receivers.push(node);
  }

  function member(node: SyntaxNode) {
    if (node.type !== "MemberExpression") {
      return;
    }

    const root = unwrapExpression(node.object);

    if (
      root.type !== "MemberExpression" &&
      !namedRootTypes.has(root.type) &&
      !freshTypes.has(root.type)
    ) {
      expressions.push(root);
    }
  }

  function charge() {
    const scopes = sourceCode.scopeManager?.scopes ?? [];

    for (const scope of scopes) {
      for (const reference of scope.references) {
        references.set(reference.identifier, reference);
      }
    }

    for (const reference of references.values()) {
      const { identifier } = reference;

      if (
        identifier.type !== "Identifier" ||
        some(sourceCode.getAncestors(identifier), ({ type }) => {
          return typeNodeTypes.has(type);
        })
      ) {
        continue;
      }

      chargeWrite(identifier, reference.resolved);
      chargeRead(reference, identifier, identifier.name);
    }

    for (const node of receivers) {
      chargeWrite(node, "receiver");
    }

    for (const node of expressions) {
      chargeWrite(node, "expression");
    }
  }

  return {
    receiver,
    member,
    charge,
  };
}
