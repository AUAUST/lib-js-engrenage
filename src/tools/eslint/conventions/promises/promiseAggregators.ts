import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("unicorn/no-await-in-promise-methods"),
    delegateRule("unicorn/no-single-promise-in-promise-methods"),
    delegateRule("unicorn/no-unsafe-promise-all-settled-values"),
  ],
});
