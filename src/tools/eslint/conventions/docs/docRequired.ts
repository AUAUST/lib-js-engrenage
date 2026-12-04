import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { defineDocRequirementRule } from "#tools/eslint/utils/defineDocRequirementRule.ts";

export default defineConvention({
  files: ["files.src"],
  typeAware: true,
  severity: "warn",
  sections: {
    entities: "entities",
    docs: "docs",
    traits: "traits",
  },
  rule: ({ entities, docs, traits }) => {
    return defineDocRequirementRule({
      entities,
      docs,
      published: traits.published,
      require: "warn",
      description: "In files whose doc tier requires `warn`, each user-facing declaration, member of an exported spec-tier interface and member of an inline options type a user-facing function takes has a JSDoc description or a public `text` doc tag with a body.",
    });
  },
});
