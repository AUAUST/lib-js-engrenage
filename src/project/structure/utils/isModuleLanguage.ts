import type { LanguageEntry } from "#batiment/languages";

/**
 * Whether `language`'s files are modules.
 */
export function isModuleLanguage(language: LanguageEntry): boolean {
  return language.modules === true;
}
