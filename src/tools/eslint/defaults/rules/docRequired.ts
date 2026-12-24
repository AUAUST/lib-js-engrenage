import { defineDocRequirementRule } from "#tools/eslint/defaults/utils/defineDocRequirementRule.ts";
import type { RuleFacts } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

export function docRequired({ entities, docs, traits }: RuleFacts): RuleModule {
  return defineDocRequirementRule({
    entities,
    docs,
    published: traits.published,
    require: "warn",
    description: "In files whose doc tier requires `warn`, each user-facing declaration, member of an exported spec-tier interface and member of an inline options type a user-facing function takes has a JSDoc description or a public `text` doc tag with a body.",
  });
}
