import { map } from "@auaust/toolkit/array";

import { withExtensions } from "#foundation/filesystem";
import type { LanguageEntry } from "#batiment/languages";
import type { Globs } from "#types";

export function listLanguageFiles(languages: readonly LanguageEntry[]): Globs {
  return map(languages, (language) => {
    return withExtensions("**/*", language.extensions);
  });
}
