import { startsWith } from "@auaust/toolkit/string";

import type { File } from "#types";

/**
 * Whether the root-relative `file` lies in `directory`, `""` being the root.
 */
export function isBelow(directory: File, file: File): boolean {
  return directory === "" || startsWith(file, `${directory}/`);
}
