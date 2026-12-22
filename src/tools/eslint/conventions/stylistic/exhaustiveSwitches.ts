import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { delegateRule } from "#tools/eslint/utils/delegateRule.ts";

export default defineConvention({
  delegates: [
    delegateRule("@typescript-eslint/switch-exhaustiveness-check", [
      {
        allowDefaultCaseForExhaustiveSwitch: true,
        considerDefaultExhaustiveForUnions: true,
        requireDefaultForNonUnion: false,
        defaultCaseCommentPattern: String.raw`[Ff]alls?\s?[Tt]hrough`,
      },
    ]),
  ],
  files: ["files.code.published", "files.code.private", "files.tooling"],
  typeAware: true,
});
