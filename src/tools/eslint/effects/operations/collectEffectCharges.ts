import type { Rule, Scope } from "eslint";
import type { Symbol, Node as TsNode, TypeChecker } from "typescript";

import { isString } from "@auaust/toolkit";

import {
  classNodeTypes,
  functionNodeTypes,
} from "#tools/eslint/effects/constants";
import { chargeThrough } from "#tools/eslint/effects/operations/chargeThrough.ts";
import { createEffectRanker } from "#tools/eslint/effects/operations/createEffectRanker.ts";
import { createGlobalCharger } from "#tools/eslint/effects/operations/createGlobalCharger.ts";
import { createImportCharger } from "#tools/eslint/effects/operations/createImportCharger.ts";
import { createStateCharger } from "#tools/eslint/effects/operations/createStateCharger.ts";
import { accessesOf } from "#tools/eslint/effects/utils/accessesOf.ts";
import { appendEntry } from "#tools/eslint/effects/utils/appendEntry.ts";
import { isCallableType } from "#tools/eslint/effects/utils/isCallableType.ts";
import { isCollectionMutator } from "#tools/eslint/effects/utils/isCollectionMutator.ts";
import { runnerOf } from "#tools/eslint/effects/utils/runnerOf.ts";
import { staticKeyName } from "#tools/eslint/effects/utils/staticKeyName.ts";
import { isTypeOnlyNode } from "#tools/eslint/utils/isTypeOnlyNode.ts";
import type {
  EffectGlobals,
  EffectRanks,
  ResolvedEffects,
} from "#batiment/effects";
import type { EntityIndex } from "#batiment/structure";
import type { TagDeclaration } from "#project/docs";
import type {
  EffectCharge,
  EffectDeclaration,
  LocalCall,
  PendingCharge,
  RankedUnit,
  SyntaxNode,
} from "#tools/eslint/effects/types";
import type { Directory } from "#types";

function isGenerator(node: SyntaxNode): boolean {
  return "generator" in node && node.generator === true;
}

function isFunctionOrClass(node: { type: string }): boolean {
  return (
    functionNodeTypes.includes(node.type) || classNodeTypes.includes(node.type)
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
  erased,
  tags,
  globals,
  aliases,
  root,
  charge,
  declare,
}: {
  context: Rule.RuleContext;
  entities: EntityIndex;
  effects: ResolvedEffects;
  erased: EffectRanks;
  tags: readonly TagDeclaration[];
  globals: readonly EffectGlobals[];
  aliases: readonly string[];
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

  const {
    rankErased,
    rankUnrankable,
    rankUnrankedGlobal,
    rankModule,
    rankAccess,
    rankDeclared,
  } = createEffectRanker({
    program,
    checker,
    entities,
    effects,
    erased,
    tags,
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
    for (const ancestor of sourceCode.getAncestors(runner).toReversed()) {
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
    append,
  });

  const importCharger = createImportCharger({
    sourceCode,
    checker,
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

      if (source.type !== "Literal" || !isString(source.value)) {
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
          sourceCode.getDeclaredVariables(declaration).filter(({ defs }) => {
            return defs.some(({ type }) => {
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
