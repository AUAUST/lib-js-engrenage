import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { Rule } from "eslint";

import { join, map } from "@auaust/toolkit/array";

import { defineStructureRule } from "#batiment/typescript";
import { countDocWords } from "#tools/eslint/defaults/utils/countDocWords.ts";
import { findJsdocBlock } from "#tools/eslint/defaults/utils/findJsdocBlock.ts";
import { readDocBudget } from "#tools/eslint/defaults/utils/readDocBudget.ts";
import { readJsdocBlock } from "#tools/eslint/defaults/utils/readJsdocBlock.ts";
import type { EntityIndex } from "#batiment/structure";
import type { DocBudget } from "#project/docs";
import type { RuleModule } from "#tools/eslint/types";

type DocPosition = "declaration" | "member";

type Declaration =
  | TSESTree.FunctionDeclaration
  | TSESTree.TSDeclareFunction
  | TSESTree.ClassDeclaration
  | TSESTree.TSInterfaceDeclaration
  | TSESTree.TSTypeAliasDeclaration
  | TSESTree.TSEnumDeclaration
  | TSESTree.VariableDeclaration;

type Member =
  | TSESTree.TSPropertySignature
  | TSESTree.TSMethodSignature
  | TSESTree.PropertyDefinition
  | TSESTree.TSAbstractPropertyDefinition
  | TSESTree.AccessorProperty
  | TSESTree.TSAbstractAccessorProperty
  | TSESTree.MethodDefinition
  | TSESTree.TSAbstractMethodDefinition
  | TSESTree.TSEnumMember
  | TSESTree.Property;

const declarationSelector = join(
  [
    AST_NODE_TYPES.FunctionDeclaration,
    AST_NODE_TYPES.TSDeclareFunction,
    AST_NODE_TYPES.ClassDeclaration,
    AST_NODE_TYPES.TSInterfaceDeclaration,
    AST_NODE_TYPES.TSTypeAliasDeclaration,
    AST_NODE_TYPES.TSEnumDeclaration,
    AST_NODE_TYPES.VariableDeclaration,
  ],
  ", ",
);

const defaultExpressionSelector = `${AST_NODE_TYPES.ExportDefaultDeclaration} > :expression`;

const memberSelector = join(
  [
    AST_NODE_TYPES.TSPropertySignature,
    AST_NODE_TYPES.TSMethodSignature,
    AST_NODE_TYPES.PropertyDefinition,
    AST_NODE_TYPES.TSAbstractPropertyDefinition,
    AST_NODE_TYPES.AccessorProperty,
    AST_NODE_TYPES.TSAbstractAccessorProperty,
    AST_NODE_TYPES.MethodDefinition,
    AST_NODE_TYPES.TSAbstractMethodDefinition,
    AST_NODE_TYPES.TSEnumMember,
    `${AST_NODE_TYPES.ObjectExpression} > ${AST_NODE_TYPES.Property}`,
  ],
  ", ",
);

/**
 * Creates the rule reporting docs over their tier's cap for their position: at
 * `info` up to `overrun` times the cap, at `warn` past it.
 */
export function defineDocCapRule({
  entities,
  docs,
  severity,
  description,
}: {
  entities: EntityIndex;
  docs: {
    readonly budgets: Readonly<Record<string, DocBudget>>;
    readonly overrun: number;
  };
  severity: "info" | "warn";
  description: string;
}): RuleModule {
  return defineStructureRule({
    entities,
    description,
    messages: {
      over: "Doc of `{{name}}` runs {{count}} words; a {{tier}} {{position}} gets {{cap}}. Keep only what the signature cannot state.",
    },
    create(context, entity) {
      const { sourceCode } = context;
      const { tier, budget } = readDocBudget(docs.budgets, entity);

      function isReported(count: number, cap: number): boolean {
        const limit = docs.overrun * cap;

        return severity === "info"
          ? cap < count && count <= limit
          : limit < count;
      }

      function measure(
        holder: TSESTree.Node,
        name: string,
        position: DocPosition,
      ) {
        const comment = findJsdocBlock(sourceCode, holder);

        if (comment === undefined) {
          return;
        }

        const count = countDocWords(sourceCode, comment);
        const cap = budget[position];

        if (!isReported(count, cap)) {
          return;
        }

        const [start, end] = readJsdocBlock(sourceCode, comment).range;

        context.report({
          loc: {
            start: sourceCode.getLocFromIndex(start),
            end: sourceCode.getLocFromIndex(end),
          },
          messageId: "over",
          data: {
            name,
            count: String(count),
            tier,
            position,
            cap: String(cap),
          },
        });
      }

      function textOf(node: TSESTree.Node): string {
        // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
        return sourceCode.getText(node as never);
      }

      function declarationName(node: Declaration): string {
        if (node.type === AST_NODE_TYPES.VariableDeclaration) {
          return join(
            map(node.declarations, ({ id }) => {
              return id.type === AST_NODE_TYPES.Identifier
                ? id.name
                : textOf(id);
            }),
            ", ",
          );
        }

        return node.id?.name ?? "default";
      }

      function memberName(node: Member): string {
        return textOf(
          node.type === AST_NODE_TYPES.TSEnumMember ? node.id : node.key,
        );
      }

      return {
        [declarationSelector](rawNode: Rule.Node) {
          // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
          const node = rawNode as unknown as Declaration;

          const holder = (
            node.parent.type === AST_NODE_TYPES.ExportNamedDeclaration ||
            node.parent.type === AST_NODE_TYPES.ExportDefaultDeclaration
          )
            ? node.parent
            : node;

          measure(holder, declarationName(node), "declaration");
        },
        [defaultExpressionSelector](rawNode: Rule.Node) {
          // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
          const node = rawNode as unknown as TSESTree.Expression;

          measure(node.parent, "default", "declaration");
        },
        [memberSelector](rawNode: Rule.Node) {
          // @debt ESLint types its AST as ESTree, without the TypeScript nodes the parser produces
          const node = rawNode as unknown as Member;

          measure(node, memberName(node), "member");
        },
      };
    },
  });
}
