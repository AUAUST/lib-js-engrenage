import type { Rule } from "eslint";

import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { RuleModule } from "#tools/eslint/types";

/**
 * Creates the rule reporting every node an ESLint `selector` matches.
 */
export function defineRestriction({
  selector,
  message,
}: {
  selector: string;
  message: string;
}): RuleModule {
  return {
    meta: createRuleMeta({
      description: message,
      messages: { restricted: message },
    }),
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
  };
}
