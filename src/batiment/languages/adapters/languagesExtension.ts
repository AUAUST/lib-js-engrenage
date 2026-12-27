import { freeze } from "@auaust/toolkit/object";

import { fieldEntrySchema } from "#batiment/languages/config/schemas/fieldEntrySchema.ts";
import { languageEntrySchema } from "#batiment/languages/config/schemas/languageEntrySchema.ts";
import type { LanguageExtension } from "#batiment/languages/ports";

/**
 * The language extension every language registry collects first, owning the
 * `languages` and `fields` slots.
 */
export const languagesExtension = freeze({
  name: "batiment/languages",
  owns: freeze({
    slots: freeze({
      languages: freeze({ entry: languageEntrySchema }),
      fields: freeze({ entry: fieldEntrySchema, nameScope: "member" }),
    }),
  }),
}) satisfies LanguageExtension;
