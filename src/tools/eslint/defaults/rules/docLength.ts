import { defineDocCapRule } from "#tools/eslint/defaults/utils/defineDocCapRule.ts";
import type { RuleFacts } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

export function docLength({ entities, docs }: RuleFacts): RuleModule {
  return defineDocCapRule({
    entities,
    docs,
    severity: "info",
    description: "The JSDoc description of a declaration or member runs no more words than its doc tier's cap for that position; reported up to `docs.overrun` times that cap.",
  });
}
