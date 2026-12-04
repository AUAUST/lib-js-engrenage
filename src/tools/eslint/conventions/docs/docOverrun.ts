import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { defineDocCapRule } from "#tools/eslint/utils/defineDocCapRule.ts";

export default defineConvention({
  files: ["files.src"],
  severity: "warn",
  sections: {
    entities: "entities",
    docs: "docs",
  },
  rule: ({ entities, docs }) => {
    return defineDocCapRule({
      entities,
      docs,
      severity: "warn",
      description: "The JSDoc description of a declaration or member runs no more words than its doc tier's cap for that position; reported past `docs.overrun` times that cap.",
    });
  },
});
