import { flatMap } from "@auaust/toolkit/array";

import { isTypeOnlyNode } from "#batiment/typescript";
import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { RuleModule } from "#tools/eslint/types";

export const noPointlessDynamicImport: RuleModule = {
  meta: createRuleMeta({
    description: "A dynamic import() never targets a module its file already imports statically.",
    messages: {
      imported: "`{{specifier}}` is already imported statically; use that binding.",
    },
  }),
  create(context) {
    // @debt reports only modules this file imports directly, while a target reachable through its static graph is just as pointless
    const staticSources = new Set(
      flatMap(context.sourceCode.ast.body, (statement) => {
        return statement.type === "ImportDeclaration" &&
          !isTypeOnlyNode(statement)
          ? [statement.source.value]
          : [];
      }),
    );

    return {
      ImportExpression(node) {
        if (
          node.source.type === "Literal" &&
          staticSources.has(node.source.value)
        ) {
          context.report({
            node,
            messageId: "imported",
            data: { specifier: String(node.source.value) },
          });
        }
      },
    };
  },
};
