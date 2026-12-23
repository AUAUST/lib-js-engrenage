import { readDebtStatement } from "#metalbrain/debt";
import { debtMarker } from "#metalbrain/debt/constants";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";

const message = `Write debt markers as \`${debtMarker} <statement>\` at the start of their own comment.`;

export default defineConvention({
  rule: {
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
  },
});
