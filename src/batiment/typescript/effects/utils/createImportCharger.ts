import type { Rule, Scope, SourceCode } from "eslint";
import type { Symbol, TypeChecker } from "typescript";

import { assemble } from "@auaust/toolkit/array";

import {
  typeNodeTypes,
  wrapperTypes,
} from "#batiment/typescript/effects/constants";
import { accessesOf } from "#batiment/typescript/effects/utils/accessesOf.ts";
import { accessOf } from "#batiment/typescript/effects/utils/accessOf.ts";
import { chargeAccesses } from "#batiment/typescript/effects/utils/chargeAccesses.ts";
import { isCallableType } from "#batiment/typescript/effects/utils/isCallableType.ts";
import { isTypeOnlyNode } from "#batiment/typescript/effects/utils/isTypeOnlyNode.ts";
import { localName } from "#batiment/typescript/effects/utils/localName.ts";
import { runnerOf } from "#batiment/typescript/effects/utils/runnerOf.ts";
import { staticKeyName } from "#batiment/typescript/effects/utils/staticKeyName.ts";
import type { EffectHost } from "#batiment/typescript/effects/ports";
import type {
  HintedUnit,
  PendingCharge,
  SyntaxAccess,
  SyntaxNode,
} from "#batiment/typescript/effects/types";
import type { createEffectRanker } from "#batiment/typescript/effects/utils/createEffectRanker.ts";

type ImportNode = Parameters<
  NonNullable<Rule.RuleListener["ImportDeclaration"]>
>[0];

type ImportExpressionNode = Parameters<
  NonNullable<Rule.RuleListener["ImportExpression"]>
>[0];

type VariableDeclaratorNode = Extract<
  SyntaxNode,
  { type: "VariableDeclarator" }
>;

function bindingOf(local: string | undefined, members: readonly string[]) {
  return assemble(local !== undefined && [local], members).join(".");
}

/**
 * Passes to `append` each import use's charge: a ranked member path invoked or
 * read at its rank; a callable passed or stored uninvoked, outside types and
 * re-exports, a `pass` hint.
 */
export function createImportCharger({
  sourceCode,
  checker,
  compiler: { SymbolFlags },
  symbolOf,
  isCallableAt,
  rankAccess,
  append,
}: {
  sourceCode: SourceCode;
  checker: TypeChecker;
  compiler: EffectHost["compiler"];
  symbolOf(node: object): Symbol | undefined;
  isCallableAt(node: SyntaxNode): boolean;
  rankAccess: ReturnType<typeof createEffectRanker>["rankAccess"];
  append(runner: SyntaxNode | undefined, pending: PendingCharge): void;
}) {
  function moduleOf(symbol: Symbol | undefined) {
    return symbol !== undefined && (symbol.flags & SymbolFlags.Alias) !== 0
      ? checker.getAliasedSymbol(symbol)
      : symbol;
  }

  function isCallable(symbol: Symbol | undefined): boolean {
    const resolved = moduleOf(symbol);

    if (resolved === undefined) {
      return false;
    }

    return isCallableType(checker.getTypeOfSymbol(resolved));
  }

  function passOf({
    symbol,
    specifier,
    path,
    site,
    binding,
  }: {
    symbol: Symbol | undefined;
    specifier: string;
    path: readonly string[];
    site: SyntaxNode;
    binding: string;
  }): HintedUnit[] {
    const ancestors = sourceCode.getAncestors(site);

    if (
      ancestors.at(-1)?.type === "ExportSpecifier" ||
      ancestors.some(({ type }) => typeNodeTypes.has(type)) ||
      !(path.length === 1 ? isCallable(symbol) : isCallableAt(site))
    ) {
      return [];
    }

    const ranked = rankAccess(symbol, specifier, path, true);

    return ranked === undefined
      ? []
      : [
          {
            ...ranked,
            binding,
            hint: "pass",
          },
        ];
  }

  function chargeBinding({
    specifier,
    accesses,
    symbol,
    name,
    local,
  }: {
    specifier: string;
    accesses: Iterable<SyntaxAccess>;
    symbol: Symbol | undefined;
    name: string;
    local: string;
  }) {
    chargeAccesses(accesses, append, (members, invoked, site) => {
      if (!invoked && (members.length === 0 || isCallableAt(site))) {
        return passOf({
          symbol,
          specifier,
          path: [name, ...members],
          site,
          binding: bindingOf(local, members),
        });
      }

      const ranked = rankAccess(symbol, specifier, [name, ...members], invoked);

      return ranked === undefined
        ? []
        : [
            {
              ...ranked,
              binding: invoked ? local : bindingOf(local, members),
              hint: undefined,
            },
          ];
    });
  }

  function chargeNamespace({
    specifier,
    accesses,
    module,
    local,
  }: {
    specifier: string;
    accesses: Iterable<SyntaxAccess>;
    module: Symbol | undefined;
    local: string | undefined;
  }) {
    chargeAccesses(accesses, append, (members, invoked, site) => {
      const [member] = members;

      if (module === undefined) {
        return [];
      }

      if (member === undefined) {
        return invoked
          ? []
          : checker.getExportsOfModule(module).flatMap((exported) => {
              return passOf({
                symbol: exported,
                specifier,
                path: [exported.name],
                site,
                binding: bindingOf(local, [exported.name]),
              });
            });
      }

      const exported = checker.tryGetMemberInModuleExports(member, module);

      if (!invoked && (members.length === 1 || isCallableAt(site))) {
        return passOf({
          symbol: exported,
          specifier,
          path: members,
          site,
          binding: bindingOf(local, members),
        });
      }

      const ranked = rankAccess(exported, specifier, members, invoked);

      return ranked === undefined
        ? []
        : [
            {
              ...ranked,
              binding: bindingOf(local, invoked ? [member] : members),
              hint: undefined,
            },
          ];
    });
  }

  function declaration(node: ImportNode) {
    const specifier = String(node.source.value);

    for (const imported of node.specifiers) {
      if (isTypeOnlyNode(imported)) {
        continue;
      }

      const local = imported.local.name;
      const symbol = symbolOf(imported.local);

      const accesses = accessesOf(
        sourceCode,
        sourceCode.getDeclaredVariables(imported),
      );

      if (imported.type === "ImportNamespaceSpecifier") {
        chargeNamespace({
          specifier,
          accesses,
          module: moduleOf(symbol),
          local,
        });

        continue;
      }

      chargeBinding({
        specifier,
        accesses,
        symbol,
        local,
        name: imported.type === "ImportDefaultSpecifier"
          ? "default"
          : imported.imported.type === "Identifier"
            ? imported.imported.name
            : String(imported.imported.value),
      });
    }
  }

  function variablesNamed(
    declarator: VariableDeclaratorNode,
    name: string,
  ): Scope.Variable[] {
    return sourceCode.getDeclaredVariables(declarator).filter((variable) => {
      return variable.name === name;
    });
  }

  function chargeDeclarator(
    declarator: VariableDeclaratorNode,
    module: Symbol,
    specifier: string,
    escape: (site: SyntaxNode) => SyntaxAccess,
  ) {
    const { id } = declarator;

    if (id.type === "Identifier") {
      return void chargeNamespace({
        specifier,
        accesses: accessesOf(sourceCode, variablesNamed(declarator, id.name)),
        module,
        local: id.name,
      });
    }

    if (id.type !== "ObjectPattern") {
      return void chargeNamespace({
        specifier,
        accesses: [escape(id)],
        module,
        local: undefined,
      });
    }

    for (const property of id.properties) {
      const name = property.type === "Property"
        ? staticKeyName(property)
        : undefined;

      const local = property.type === "RestElement"
        ? localName(property.argument)
        : localName(property.value);

      if (local === undefined) {
        chargeNamespace({
          specifier,
          accesses: [escape(property)],
          module,
          local: undefined,
        });

        continue;
      }

      const accesses = accessesOf(
        sourceCode,
        variablesNamed(declarator, local),
      );

      if (property.type === "RestElement") {
        chargeNamespace({
          specifier,
          accesses,
          module,
          local,
        });

        continue;
      }

      if (name === undefined) {
        chargeNamespace({
          specifier,
          accesses: [escape(property)],
          module,
          local: undefined,
        });

        continue;
      }

      chargeBinding({
        specifier,
        accesses,
        symbol: checker.tryGetMemberInModuleExports(name, module),
        name,
        local,
      });
    }
  }

  /**
   * Follows the module `node` loads through its `await` into the binding or
   * member it reaches; a module it cannot follow passes every callable export.
   */
  function expression(
    node: ImportExpressionNode,
    module: Symbol,
    specifier: string,
  ) {
    const ancestors = sourceCode.getAncestors(node);
    const runner = runnerOf([...ancestors, node]);

    function escape(site: SyntaxNode): SyntaxAccess {
      return {
        site,
        members: [],
        invoked: false,
        runner,
      };
    }

    let index = ancestors.length - 1;
    let awaited = false;
    let value: SyntaxNode = node;

    for (let ancestor = ancestors[index]; ancestor !== undefined;) {
      if (!awaited && ancestor.type === "AwaitExpression") {
        awaited = true;
      } else if (!wrapperTypes.has(ancestor.type)) {
        break;
      }

      value = ancestor;
      index -= 1;
      ancestor = ancestors[index];
    }

    // @debt a module reached through `.then`, or a destructured namespace import, is not followed, so every callable export is hinted as passed instead of charging the members its callback uses
    if (!awaited) {
      return void chargeNamespace({
        specifier,
        accesses: [escape(node)],
        module,
        local: undefined,
      });
    }

    const parent = ancestors[index];

    if (parent?.type === "VariableDeclarator" && parent.init === value) {
      return void chargeDeclarator(parent, module, specifier, escape);
    }

    const access = accessOf(ancestors.slice(0, index + 1), value);

    chargeNamespace({
      specifier,
      accesses: access === undefined ? [] : [access],
      module,
      local: undefined,
    });
  }

  return { declaration, expression };
}
