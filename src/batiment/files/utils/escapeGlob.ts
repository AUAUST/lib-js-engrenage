import { includes } from "@auaust/toolkit/string";

import type { File, Glob } from "#types";

const globCharacters = "*?[]{}()!+@\\";

const escapedBackslash = "[\\\\]";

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
    } else if (includes(globCharacters, character)) {
      glob += `[${character}]`;
    } else {
      glob += character;
    }
  }

  return glob;
}
