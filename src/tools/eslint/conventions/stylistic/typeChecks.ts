import { typeAwareFiles } from "#tools/eslint/constants";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/prefer-optional-chain"),
    delegateRule("@typescript-eslint/prefer-readonly"),
  ],
  files: typeAwareFiles,
  typeAware: true,
});
