import type { Rule, Scope } from "eslint";
import type { Symbol, Node as TsNode, TypeChecker } from "typescript";

import { isNotString } from "@auaust/toolkit";
import { filter, includes, some, toReversed } from "@auaust/toolkit/array";

import {
  classNodeTypes,
  functionNodeTypes,
} from "#batiment/typescript/effects/constants";
import { chargeThrough } from "#batiment/typescript/effects/operations/chargeThrough.ts";
import { accessesOf } from "#batiment/typescript/effects/utils/accessesOf.ts";
import { appendEntry } from "#batiment/typescript/effects/utils/appendEntry.ts";
import { createEffectRanker } from "#batiment/typescript/effects/utils/createEffectRanker.ts";
import { createGlobalCharger } from "#batiment/typescript/effects/utils/createGlobalCharger.ts";
import { createImportCharger } from "#batiment/typescript/effects/utils/createImportCharger.ts";
import { createLoadCharger } from "#batiment/typescript/effects/utils/createLoadCharger.ts";
import { createStateCharger } from "#batiment/typescript/effects/utils/createStateCharger.ts";
import { isCallableType } from "#batiment/typescript/effects/utils/isCallableType.ts";
import { isCollectionMutator } from "#batiment/typescript/effects/utils/isCollectionMutator.ts";
import { runnerOf } from "#batiment/typescript/effects/utils/runnerOf.ts";
import { staticKeyName } from "#batiment/typescript/effects/utils/staticKeyName.ts";
import { isTypeOnlyNode } from "#batiment/typescript/utils/isTypeOnlyNode.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type { EntityIndex } from "#batiment/structure";
import type { EffectHost } from "#batiment/typescript/effects/ports";
import type {
  EffectCharge,
  EffectDeclaration,
  LocalCall,
  PendingCharge,
  RankedUnit,
  SyntaxNode,
} from "#batiment/typescript/effects/types";
import type { Directory } from "#types";

function isGenerator(node: SyntaxNode): boolean {
  return "generator" in node && node.generator === true;
}

function isFunctionOrClass(node: { type: string }): boolean {
  return (
    includes(functionNodeTypes, node.type) ||
    includes(classNodeTypes, node.type)
  );
}

/**
 * Collects a file's charges by the innermost function whose body runs each: a
 * local function or class invoked while the module evaluates charges there what
 * its body runs, through its own local calls. A declaration carrying an effect
 * doc tag goes to `declare`, its body's charges carrying that tag.
 */
export function collectEffectCharges({
  context,
  entities,
  effects,
  host,
  environment,
  root,
  charge,
  declare,
}: {
  context: Rule.RuleContext;
  entities: EntityIndex;
  effects: ResolvedEffects;
  host: EffectHost;
  environment: string | undefined;
  root: Directory;
  charge(found: EffectCharge): void;
  declare(found: EffectDeclaration): void;
}): Rule.RuleListener {
  const { sourceCode } = context;
  const services = sourceCode.parserServices;

  if (services?.program == null || services.esTreeNodeToTSNodeMap == null) {
    return {};
  }

  const { program, esTreeNodeToTSNodeMap } = services;
  const checker: TypeChecker = program.getTypeChecker();
  const { globals, aliases, erased, loaders } = host.effectsOf(environment);

  const {
    rankErased,
    rankUnrankable,
    rankUnrankedGlobal,
    rankModule,
    rankLoaded,
    rankAccess,
    rankDeclared,
  } = createEffectRanker({
    program,
    checker,
    entities,
    effects,
    erased,
    host,
    root,
  });

  const runs = new Map<SyntaxNode | undefined, PendingCharge[]>();
  const calls = new Map<SyntaxNode | undefined, LocalCall[]>();

  function append(runner: SyntaxNode | undefined, pending: PendingCharge) {
    appendEntry(runs, runner, pending);
  }

  // @debt the ESTree-to-TS node map is untyped here, so nodes are cast `as TsNode` with no stated invariant
  function tsNodeOf(node: object): TsNode {
    return esTreeNodeToTSNodeMap.get(node) as TsNode;
  }

  function symbolOf(node: object): Symbol | undefined {
    return checker.getSymbolAtLocation(tsNodeOf(node));
  }

  function isCallableAt(node: SyntaxNode): boolean {
    return isCallableType(checker.getTypeAtLocation(tsNodeOf(node)));
  }

  function declaredOf(runner: SyntaxNode): string | undefined {
    return rankDeclared(tsNodeOf(runner));
  }

  /**
   * Passes `node` to `declare` when it carries an effect doc tag. A function or
   * class a declaration holds as its value reads that declaration's tag too, so
   * only the value is passed.
   */
  function declareTagged(node: SyntaxNode) {
    const level = declaredOf(node);

    if (level !== undefined) {
      declare({ node, level });
    }
  }

  function creatorOf(runner: SyntaxNode): string | undefined {
    for (const ancestor of toReversed(sourceCode.getAncestors(runner))) {
      if (!isFunctionOrClass(ancestor)) {
        continue;
      }

      const level = declaredOf(ancestor);

      if (level !== undefined) {
        return level;
      }
    }
  }

  function chargeModule({
    node,
    specifier,
    loaded,
    runner,
    sideEffect = false,
  }: {
    node: SyntaxNode;
    specifier: string;
    loaded: RankedUnit | undefined;
    runner: SyntaxNode | undefined;
    sideEffect?: boolean;
  }) {
    if (loaded !== undefined) {
      append(runner, {
        node,
        operation: "evaluate",
        binding: specifier,
        sideEffect,
        hint: undefined,
        ...loaded,
      });
    }
  }

  function chargeSource(
    node: SyntaxNode,
    source: SyntaxNode & { value?: unknown },
    runner: SyntaxNode | undefined,
    sideEffect = false,
  ) {
    const specifier = String(source.value);

    chargeModule({
      node,
      specifier,
      loaded: rankErased(specifier) ?? rankModule(symbolOf(source), specifier),
      runner,
      sideEffect,
    });
  }

  function recordLocal(
    variables: readonly Scope.Variable[],
    callee: SyntaxNode,
    name: string,
  ) {
    for (const invocation of accessesOf(sourceCode, variables)) {
      if (invocation.invoked && invocation.members.length === 0) {
        appendEntry(calls, invocation.runner, {
          callee,
          node: invocation.site,
          name,
        });
      }
    }
  }

  const globalCharger = createGlobalCharger({
    sourceCode,
    effects,
    globals,
    aliases,
    isCallableAt,
    rankUnranked: rankUnrankedGlobal,
    invoke: createLoadCharger({
      importer: context.filename,
      loaders,
      rankLoaded,
      append,
    }),
    append,
  });

  const importCharger = createImportCharger({
    sourceCode,
    checker,
    compiler: host.compiler,
    symbolOf,
    isCallableAt,
    rankAccess,
    append,
  });

  function mutates(member: SyntaxNode): boolean {
    return (
      member.type === "MemberExpression" &&
      isCollectionMutator({
        program,
        type: checker.getNonNullableType(
          checker.getTypeAtLocation(tsNodeOf(member.object)),
        ),
        method: staticKeyName({
          computed: member.computed,
          key: member.property,
        }),
      })
    );
  }

  const stateCharger = createStateCharger({
    sourceCode,
    mutates,
    append,
  });

  return {
    "ImportDeclaration"(declaration) {
      if (isTypeOnlyNode(declaration)) {
        return;
      }

      chargeSource(
        declaration,
        declaration.source,
        undefined,
        declaration.specifiers.length === 0,
      );

      importCharger.declaration(declaration);
    },
    "ImportExpression"(expression) {
      const runner = runnerOf([
        ...sourceCode.getAncestors(expression),
        expression,
      ]);

      const { source } = expression;

      if (source.type !== "Literal" || isNotString(source.value)) {
        return void chargeModule({
          node: expression,
          specifier: sourceCode.getText(source),
          loaded: rankUnrankable(),
          runner,
        });
      }

      const specifier = source.value;
      const module = symbolOf(source);

      chargeSource(expression, source, runner);

      if (module === undefined || rankErased(specifier) !== undefined) {
        return;
      }

      importCharger.expression(expression, module, specifier);
    },
    "ExportAllDeclaration"(declaration) {
      if (!isTypeOnlyNode(declaration)) {
        chargeSource(declaration, declaration.source, undefined);
      }
    },
    "ExportNamedDeclaration"(declaration) {
      if (declaration.source != null && !isTypeOnlyNode(declaration)) {
        chargeSource(declaration, declaration.source, undefined);
      }
    },
    "FunctionDeclaration"(declaration) {
      if (declaration.id != null && !isGenerator(declaration)) {
        recordLocal(
          filter(sourceCode.getDeclaredVariables(declaration), ({ defs }) => {
            return some(defs, ({ type }) => {
              return type === "FunctionName";
            });
          }),
          declaration,
          declaration.id.name,
        );
      }
    },
    "ClassDeclaration"(declaration) {
      if (declaration.id != null) {
        recordLocal(
          sourceCode.getDeclaredVariables(declaration),
          declaration,
          declaration.id.name,
        );
      }
    },
    "VariableDeclarator"(declarator) {
      const { id, init } = declarator;

      if (
        declarator.parent.type === "VariableDeclaration" &&
        declarator.parent.kind === "const" &&
        id.type === "Identifier" &&
        init != null &&
        isFunctionOrClass(init) &&
        !isGenerator(init)
      ) {
        recordLocal(sourceCode.getDeclaredVariables(declarator), init, id.name);
      }

      if (init == null || !isFunctionOrClass(init)) {
        declareTagged(declarator);
      }
    },
    "ExportDefaultDeclaration"(declaration) {
      if (!isFunctionOrClass(declaration.declaration)) {
        declareTagged(declaration);
      }
    },
    ":function, ClassDeclaration, ClassExpression, TSEnumDeclaration, TSModuleDeclaration": declareTagged,
    "MetaProperty": globalCharger.meta,
    "ThisExpression": stateCharger.receiver,
    "MemberExpression": stateCharger.member,
    "Program:exit"() {
      globalCharger.charge();
      stateCharger.charge();

      for (const [runner, ran] of runs) {
        const declared = runner === undefined ? undefined : declaredOf(runner);

        const creator = runner === undefined || declared !== undefined
          ? undefined
          : creatorOf(runner);

        for (const pending of ran) {
          charge({
            ...pending,
            position: runner === undefined ? "evaluation" : "invocation",
            through: undefined,
            declared,
          });

          if (creator !== undefined && pending.hint === undefined) {
            charge({
              ...pending,
              position: "invocation",
              through: undefined,
              declared: creator,
              hint: "escape",
            });
          }
        }
      }

      for (const call of calls.get(undefined) ?? []) {
        chargeThrough({
          call,
          runs,
          calls,
          charge,
        });
      }
    },
  };
}
