import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("unicorn/no-await-expression-member"),
    delegateRule("unicorn/prefer-top-level-await"),
  ],
  ignores: ["files.test"],
});
