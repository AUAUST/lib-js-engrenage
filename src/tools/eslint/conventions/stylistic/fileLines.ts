import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  sections: { format: "format" },
  ignores: ["files.test", "files.generated"],
  delegates({ format }) {
    return [
      delegateRule("max-lines", [
        {
          max: format.maxFileLines,
          skipBlankLines: true,
          skipComments: true,
        },
      ]),
    ];
  },
});
