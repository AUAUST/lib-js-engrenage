import { typeAwareFiles } from "#tools/eslint/constants";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [delegateRule("@typescript-eslint/no-floating-promises")],
  files: typeAwareFiles,
  typeAware: true,
});
