import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("no-else-return", [
      {
        allowElseIf: false,
      },
    ]),
    delegateRule("no-unneeded-ternary"),
  ],
});
