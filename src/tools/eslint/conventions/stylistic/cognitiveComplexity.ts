import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  sections: { format: "format" },
  delegates({ format }) {
    return [
      delegateRule("sonarjs/cognitive-complexity", [
        format.maxCognitiveComplexity,
      ]),
    ];
  },
});
