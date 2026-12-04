import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/consistent-type-assertions", [
      {
        assertionStyle: "as",
        objectLiteralTypeAssertions: "allow",
        arrayLiteralTypeAssertions: "allow",
      },
    ]),
    delegateRule("@typescript-eslint/no-inferrable-types"),
    delegateRule("@typescript-eslint/no-invalid-void-type", [
      {
        allowAsThisParameter: true,
        allowInGenericTypeArguments: true,
      },
    ]),
  ],
});
