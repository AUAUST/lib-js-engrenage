import {
  escapedBackslash,
  globCharacters,
} from "#foundation/filesystem/constants";
import type { File } from "#types/File";
import type { Glob } from "#types/Glob";

/**
 * A glob matching only `path`, each glob character as a one-character class:
 * `[*]`, and `[\\]` for a backslash. Node's glob misreads `[!]`, `[\\]` and
 * braces holding a comma.
 */
export function escapeGlob(path: File): Glob {
  let glob = "";

  for (const character of path) {
    if (character === "\\") {
      glob += escapedBackslash;
    } else if (globCharacters.includes(character)) {
      glob += `[${character}]`;
    } else {
      glob += character;
    }
  }

  return glob;
}
