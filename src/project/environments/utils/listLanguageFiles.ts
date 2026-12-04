import { withExtensions } from "#foundation/filesystem";
import type { LanguageEntry } from "#project/environments/ports";
import type { Globs } from "#types";

export function listLanguageFiles(languages: readonly LanguageEntry[]): Globs {
  return languages.map((language) => {
    return withExtensions("**/*", language.extensions);
  });
}
