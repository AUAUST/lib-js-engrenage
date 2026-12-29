import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";
import type { Program, Node as TsNode } from "typescript";

import { every, map, some } from "@auaust/toolkit/array";

import { defineStructureRule } from "#batiment/typescript";
import { specDocTier } from "#project/docs/constants";
import { getSurfaceIndex } from "#tools/eslint/defaults/utils/getSurfaceIndex.ts";
import { hasDocBody } from "#tools/eslint/defaults/utils/hasDocBody.ts";
import { isPlainAlias } from "#tools/eslint/defaults/utils/isPlainAlias.ts";
import { listInlineOptions } from "#tools/eslint/defaults/utils/listInlineOptions.ts";
import { listModuleExports } from "#tools/eslint/defaults/utils/listModuleExports.ts";
import { listOverloadSignatures } from "#tools/eslint/defaults/utils/listOverloadSignatures.ts";
import { listUndocumentedMembers } from "#tools/eslint/defaults/utils/listUndocumentedMembers.ts";
import { listUndocumentedOptions } from "#tools/eslint/defaults/utils/listUndocumentedOptions.ts";
import { readDocBudget } from "#tools/eslint/defaults/utils/readDocBudget.ts";
import { readOverload } from "#tools/eslint/defaults/utils/readOverload.ts";
import { stateTypeAwareness } from "#tools/eslint/defaults/utils/stateTypeAwareness.ts";
import { unwrapExport } from "#tools/eslint/defaults/utils/unwrapExport.ts";
import type { EntityIndex } from "#batiment/structure";
import type { DocBudget, TagDeclaration } from "#project/docs";
import type { SurfaceIndex } from "#tools/eslint/defaults/apis";
import type {
  ModuleExport,
  SurfaceReach,
  TypeServices,
} from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

function resolveReach(
  reach: DocBudget["reach"],
  published: boolean,
): SurfaceReach {
  if (reach !== "surface") {
    return reach;
  }

  return published ? "package" : "domain";
}

/**
 * Creates the reader of which statements of `root` hold docs, those of an
 * overloaded function standing on its signatures.
 */
function createDocReader(
  sourceCode: SourceCode,
  root: TSESTree.Program,
  declarations: ReadonlyMap<string, TagDeclaration>,
) {
  const overloads = listOverloadSignatures(root);

  function isDocumented(node: TSESTree.Node): boolean {
    return hasDocBody(sourceCode, node, declarations);
  }

  function signaturesOf(
    statement: TSESTree.ProgramStatement,
  ): readonly TSESTree.ProgramStatement[] | undefined {
    const overload = readOverload(statement);

    return overload === undefined ? undefined : overloads.get(overload.key);
  }

  function isOverloadImplementation(
    statement: TSESTree.ProgramStatement,
  ): boolean {
    return (
      readOverload(statement)?.implementation === true &&
      signaturesOf(statement) !== undefined
    );
  }

  function isStatementDocumented(
    statement: TSESTree.ProgramStatement,
  ): boolean {
    const signatures = signaturesOf(statement);

    return signatures === undefined
      ? isDocumented(statement)
      : some(signatures, (signature) => {
          return isDocumented(signature);
        });
  }

  return {
    isDocumented,
    isOverloadImplementation,
    isStatementDocumented,
  };
}

/**
 * Creates the rule reporting undocumented user-facing declarations, members of
 * exported spec-tier interfaces and of inline options types, in files whose
 * tier's `require` is `require`.
 */
export function defineDocRequirementRule({
  entities,
  docs,
  published,
  require,
  description,
}: {
  entities: EntityIndex;
  docs: {
    readonly tags: readonly TagDeclaration[];
    readonly budgets: Readonly<Record<string, DocBudget>>;
  };
  /**
   * Whether the package is published, making a `surface` reach read `package`,
   * else `domain`.
   */
  published: boolean;
  require: Exclude<DocBudget["require"], "off">;
  description: string;
}): RuleModule {
  const declarations: ReadonlyMap<
    string,
    TagDeclaration
  > = new Map(map(docs.tags, (tag) => [tag.name, tag] as const));

  const rule = defineStructureRule({
    entities,
    description,
    messages: {
      required: "`{{name}}` is user-facing: document what its signature cannot state.",
      option: "`{{name}}` configures `{{owner}}`: document what it changes.",
    },
    create(context, entity) {
      const { sourceCode } = context;

      const { tier, budget } = readDocBudget(docs.budgets, entity);

      const services = sourceCode.parserServices;

      if (
        budget.require !== require ||
        services?.program == null ||
        services.esTreeNodeToTSNodeMap == null
      ) {
        return {};
      }

      const reach = resolveReach(budget.reach, published);

      const program: Program = services.program;
      const { esTreeNodeToTSNodeMap } = services;

      // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
      const root = sourceCode.ast as unknown as TSESTree.Program;

      // @debt the ESTree-to-TS node map is untyped here, so nodes are cast `as TsNode` with no stated invariant
      function tsNodeOf(node: TSESTree.Node): TsNode {
        return esTreeNodeToTSNodeMap.get(node) as TsNode;
      }

      const types: TypeServices = { program, tsNodeOf };

      const {
        isDocumented,
        isOverloadImplementation,
        isStatementDocumented,
      } = createDocReader(sourceCode, root, declarations);

      function checkMembers({ name, symbol, statements }: ModuleExport) {
        for (const statement of statements) {
          if (isOverloadImplementation(statement)) {
            continue;
          }

          const node = unwrapExport(statement);

          if (
            tier === specDocTier &&
            node.type === AST_NODE_TYPES.TSInterfaceDeclaration
          ) {
            for (const member of listUndocumentedMembers(node, {
              isDocumented,
              types,
              sourceCode,
            })) {
              context.report({
                node: member.node,
                messageId: "required",
                data: { name: member.name },
              });
            }
          }

          for (const literal of listInlineOptions(statement, symbol.name)) {
            for (const option of listUndocumentedOptions(literal, name, {
              isDocumented,
              sourceCode,
            })) {
              context.report({
                node: option.node,
                messageId: "option",
                data: { name: option.name, owner: option.owner },
              });
            }
          }
        }
      }

      function check(unit: ModuleExport, surface: SurfaceIndex) {
        if (!surface.isExported(unit.symbol, reach)) {
          return;
        }

        if (
          !every(unit.statements, isStatementDocumented) &&
          !every(unit.statements, (statement) => isPlainAlias(statement, types))
        ) {
          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(unit.start),
              end: sourceCode.getLocFromIndex(unit.end),
            },
            messageId: "required",
            data: {
              name: unit.name,
            },
          });
        }

        checkMembers(unit);
      }

      return {
        Program() {
          const surface = getSurfaceIndex(program, entities);

          for (const unit of listModuleExports(
            program.getTypeChecker(),
            root,
            tsNodeOf(root),
          )) {
            check(unit, surface);
          }
        },
      };
    },
  });

  return stateTypeAwareness(rule, true);
}
