import { startsWith } from "@auaust/toolkit/string";

import type { Directory } from "#types";

export function isBelow(directory: Directory, path: string): boolean {
  return directory === "." || startsWith(path, `${directory}/`);
}
