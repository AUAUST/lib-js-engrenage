import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("no-promise-executor-return"),
    delegateRule("unicorn/no-multiple-promise-resolver-calls"),
    delegateRule("unicorn/no-useless-promise-resolve-reject"),
    delegateRule("unicorn/prefer-promise-static-methods"),
  ],
});
