import { zod } from "#constants";
import { defineImportReplacement } from "#tools/eslint/defaults/utils/defineImportReplacement.ts";

export const noZodClassic = defineImportReplacement({
  source: zod,
  replacement: "`zod/mini`",
});
