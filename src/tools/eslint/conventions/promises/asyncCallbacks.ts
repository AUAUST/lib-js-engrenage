import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("unicorn/no-async-iterator-callback"),
    delegateRule("unicorn/no-async-promise-finally"),
  ],
});
