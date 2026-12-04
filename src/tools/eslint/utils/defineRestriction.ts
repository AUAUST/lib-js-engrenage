import type { Rule } from "eslint";

import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";

export function defineRestriction({
  selector,
  message,
  ...forward
}: {
  /**
   * ESLint selector of the nodes to report.
   */
  selector: string;
  message: string;
} & Partial<
  Pick<Convention, "files" | "ignores" | "enabled" | "traits" | "requires">
>): Convention {
  return defineConvention({
    rule: {
      meta: {
        type: "problem",
        docs: {
          description: message,
        },
        messages: {
          restricted: message,
        },
        schema: [],
      },
      create(context) {
        return {
          [selector](node: Rule.Node) {
            context.report({
              node,
              messageId: "restricted",
            });
          },
        };
      },
    },
    ...forward,
  });
}
