import { filter, flatMap, toDeduplicated } from "@auaust/toolkit/array";

/**
 * The extensions of `languages` whose files are modules, in their order.
 */
export function listModuleExtensions(
  languages: readonly LanguageEntry[],
): readonly string[] {
  return toDeduplicated(
    flatMap(filter(languages, isModuleLanguage), (language) => {
      return language.extensions;
    }),
  );
}

import { isModuleLanguage } from "#project/structure/utils/isModuleLanguage.ts";
import type { LanguageEntry } from "#batiment/languages";
