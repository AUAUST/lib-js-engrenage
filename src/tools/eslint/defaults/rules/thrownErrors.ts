import { some } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { throws } from "#project/docs";
import { isJsdocBlock } from "#tools/eslint/defaults/utils/isJsdocBlock.ts";
import { readJsdocBlock } from "#tools/eslint/defaults/utils/readJsdocBlock.ts";
import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { RuleFacts, SourceComment } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

// @debt prose detection is heuristic: it misses errors stated in other words and flags prose that mentions throwing without documenting an error
const throwing = /throw|raise/i;

const throwsTag = throws().name;

export function thrownErrors({ docs }: RuleFacts): RuleModule {
  const declared = some(docs.tags, ({ name }) => name === throwsTag);

  return {
    meta: createRuleMeta({
      description: "A JSDoc block stating a thrown error documents it in a `@throws` tag.",
      messages: {
        prose: "This block states a thrown error in prose: document it in a `@throws {ErrorClass} <condition>` tag.",
      },
    }),
    create(context) {
      if (!declared) {
        return {};
      }

      const { sourceCode } = context;

      function check(comment: SourceComment) {
        const { value } = comment;

        if (!throwing.test(value) && !includes(value, "Error")) {
          return;
        }

        const { range, tags } = readJsdocBlock(sourceCode, comment);

        if (some(tags, ({ name }) => name === throwsTag)) {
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
}
