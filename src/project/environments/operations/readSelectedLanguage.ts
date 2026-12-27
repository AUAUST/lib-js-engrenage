import { find } from "@auaust/toolkit/array";

import { readSelectedLanguages } from "#project/environments/operations/readSelectedLanguages.ts";
import type { LanguageEntry } from "#batiment/languages";
import type { ConfigResolver } from "#project/config";

/**
 * Reads the language named `name` as `readSelectedLanguages` gives it; `undefined`
 * when no registered environment selects it.
 */
export async function readSelectedLanguage(
  config: ConfigResolver,
  name: string,
): Promise<LanguageEntry | undefined> {
  const languages = await readSelectedLanguages(config);

  return find(languages, (candidate) => candidate.name === name);
}
