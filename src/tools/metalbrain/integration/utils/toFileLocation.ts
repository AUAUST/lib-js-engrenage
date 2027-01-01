import { map } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import type { FileLocation } from "#project/config";
import type { Globs } from "#types";

/**
 * The location of what `globs`, in .gitignore syntax, match: a directory when
 * they name one alone.
 */
export function toFileLocation(globs: Globs): FileLocation {
  const [path, ...others] = globs;

  if (path !== undefined && others.length === 0 && endsWith(path, "/")) {
    return { directory: path.slice(0, -1) };
  }

  return {
    globs: map(globs, (glob) => {
      return endsWith(glob, "/") ? `${glob}**` : glob;
    }),
  };
}
