import { zod } from "#constants";
import { defineImportReplacement } from "#tools/eslint/defaults/utils/defineImportReplacement.ts";

export const noZodNamespace = defineImportReplacement({
  source: `${zod}/mini`,
  imports: ["default", "z"],
  replacement: "named imports",
});
