import { withExtensions } from "#foundation/filesystem";
import type { LanguageEntry } from "#project/environments/ports/LanguageEntry.ts";
import type { Globs } from "#types/Globs.ts";

export function listLanguageFiles(languages: readonly LanguageEntry[]): Globs {
  return languages.map((language) => {
    return withExtensions("**/*", language.extensions);
  });
}
