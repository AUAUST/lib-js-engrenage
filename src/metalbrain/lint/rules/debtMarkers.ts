import type { Rule } from "eslint";

import { readDebtStatement } from "#metalbrain/debt";
import { debtMarker } from "#metalbrain/debt/constants";

const message = `Write debt markers as \`${debtMarker} <statement>\` at the start of their own comment.`;

export const debtMarkers: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: message,
    },
    messages: {
      malformedDebtMarker: message,
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const isMention = comment.value.toLowerCase().includes(debtMarker);

          if (isMention && readDebtStatement(comment.value) === undefined) {
            context.report({
              loc: comment.loc!,
              messageId: "malformedDebtMarker",
            });
          }
        }
      },
    };
  },
};
