import { throws } from "#project/docs/index.ts";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { isJsdocBlock } from "#tools/eslint/utils/isJsdocBlock.ts";
import { readJsdocBlock } from "#tools/eslint/utils/readJsdocBlock.ts";
import type { SourceComment } from "#tools/eslint/types/SourceComment.ts";

// @debt prose detection is heuristic: it misses errors stated in other words and flags prose that mentions throwing without documenting an error
const throwing = /throw|raise/i;

const throwsTag = throws().name;

export default defineConvention({
  sections: { docs: "docs" },
  rule({ docs }) {
    const declared = docs.tags.some(({ name }) => name === throwsTag);

    return {
      meta: {
        type: "problem",
        docs: {
          description: "A JSDoc block stating a thrown error documents it in a `@throws` tag.",
        },
        messages: {
          prose: "This block states a thrown error in prose: document it in a `@throws {ErrorClass} <condition>` tag.",
        },
        schema: [],
      },
      create(context) {
        if (!declared) {
          return {};
        }

        const { sourceCode } = context;

        function check(comment: SourceComment) {
          const { value } = comment;

          if (!throwing.test(value) && !value.includes("Error")) {
            return;
          }

          const { range, tags } = readJsdocBlock(sourceCode, comment);

          if (tags.some(({ name }) => name === throwsTag)) {
            return;
          }

          context.report({
            loc: {
              start: sourceCode.getLocFromIndex(range[0]),
              end: sourceCode.getLocFromIndex(range[1]),
            },
            messageId: "prose",
          });
        }

        return {
          "Program:exit"() {
            for (const comment of sourceCode.getAllComments()) {
              if (isJsdocBlock(comment)) {
                check(comment);
              }
            }
          },
        };
      },
    };
  },
});
