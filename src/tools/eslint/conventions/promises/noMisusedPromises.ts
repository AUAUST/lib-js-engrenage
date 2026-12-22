import { typeAwareFiles } from "#tools/eslint/constants";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/no-misused-promises", [
      {
        checksVoidReturn: false,
      },
    ]),
  ],
  files: typeAwareFiles,
  typeAware: true,
});
