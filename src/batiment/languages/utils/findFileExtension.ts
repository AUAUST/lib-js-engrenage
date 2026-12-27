import { endsWith } from "@auaust/toolkit/string";

import type { File } from "#types";

/**
 * The longest of `extensions` that `file` ends with.
 */
export function findFileExtension(
  file: File,
  extensions: readonly string[],
): string | undefined {
  let found: string | undefined;

  for (const extension of extensions) {
    if (
      endsWith(file, extension) &&
      (found === undefined || extension.length > found.length)
    ) {
      found = extension;
    }
  }

  return found;
}
