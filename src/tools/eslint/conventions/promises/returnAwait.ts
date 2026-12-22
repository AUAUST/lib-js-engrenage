import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule(
      "@typescript-eslint/return-await",
      ["error-handling-correctness-only"],
      { ignoredMessages: ["nonPromiseAwait"] },
    ),
  ],
  files: ["files.code.published", "files.code.private", "files.tooling"],
  typeAware: true,
});
