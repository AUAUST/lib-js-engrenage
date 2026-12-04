import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule(
      "object-shorthand",
      [
        "always",
        {
          avoidQuotes: true,
        },
      ],
      {
        ignoredMessages: ["expectedLiteralMethodLongform"],
      },
    ),
    delegateRule("prefer-object-spread"),
  ],
});
