import { posix } from "node:path";

import { builtExtension } from "#tools/tsdown/constants";
import type { BinExecutable } from "#project/environments";

/**
 * The built file under `outDir` a bin command's executable builds to.
 */
export function resolveCommandFile(
  { stem }: BinExecutable,
  outDir: string,
): string {
  return `./${posix.join(outDir, `${stem}${builtExtension}`)}`;
}
