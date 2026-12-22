import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/await-thenable", [
      {
        allowMixedPromiseArrays: true,
      },
    ]),
  ],
  files: ["files.code.published", "files.code.private", "files.tooling"],
  typeAware: true,
});
