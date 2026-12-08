import { flatMap } from "@auaust/toolkit/array";

import type { LanguageEntry } from "#batiment/languages";

/**
 * The declaration file suffixes of `languages` whose files are modules.
 */
export function listModuleDeclarations(
  languages: readonly LanguageEntry[],
): readonly string[] {
  return flatMap(languages, ({ modules, declarations }) => {
    return modules === true && declarations !== undefined ? [declarations] : [];
  });
}
