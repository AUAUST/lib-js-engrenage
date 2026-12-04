import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("import-x/no-duplicates", [
      {
        "prefer-inline": true,
      },
    ]),
  ],
});
