import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  sections: { typescript: "typescript" },
  delegates: ({ typescript }) => {
    return typescript.verbatimModuleSyntax
      ? [
          delegateRule("@typescript-eslint/consistent-type-imports", [
            {
              fixStyle: "inline-type-imports",
            },
          ]),
          delegateRule("@typescript-eslint/no-import-type-side-effects"),
        ]
      : [];
  },
});
