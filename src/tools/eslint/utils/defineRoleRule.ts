import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { RoleRule } from "#tools/eslint/ports/RoleRule.ts";

/**
 * Builds a role rule of type `problem`, taking no options.
 */
export function defineRoleRule({
  description,
  messages,
  create,
}: {
  /**
   * What the rule checks, as editors and documentation show it.
   */
  description: string;
  /**
   * Report messages by message id, with `{{placeholder}}` data.
   */
  messages: Record<string, string>;
} & Pick<RoleRule["rule"], "create">): RoleRule {
  return {
    rule: {
      meta: createRuleMeta({ description, messages }),
      create,
    },
  };
}
