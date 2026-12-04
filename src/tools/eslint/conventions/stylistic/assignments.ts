import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("logical-assignment-operators", [
      "always",
      {
        enforceForIfStatements: true,
      },
    ]),
    delegateRule("operator-assignment", ["always"]),
  ],
});
