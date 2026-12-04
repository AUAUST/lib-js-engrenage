import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/consistent-generic-constructors", [
      "constructor",
    ]),
    delegateRule("@typescript-eslint/method-signature-style", ["method"]),
    delegateRule("@typescript-eslint/no-extraneous-class"),
    delegateRule("@typescript-eslint/prefer-function-type"),
    delegateRule("unicorn/prefer-type-literal-last"),
  ],
});
