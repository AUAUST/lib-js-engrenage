import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  sections: { format: "format" },
  ignores: ["files.test"],
  delegates({ format }) {
    return [
      delegateRule("max-lines-per-function", [
        {
          max: format.maxFunctionLines,
          skipBlankLines: true,
          skipComments: true,
        },
      ]),
    ];
  },
});
