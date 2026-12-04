import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("unused-imports/no-unused-vars", [
      {
        args: "after-used",
        caughtErrors: "none",
        argsIgnorePattern: "^(?:_|(?:ignored|unused)(?:[A-Z\\d_]|$))",
        ignoreRestSiblings: true,
      },
    ]),
  ],
  severity: "info",
});
