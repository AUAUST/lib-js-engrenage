import { realpath } from "node:fs/promises";

import { isWithin } from "#foundation/filesystem";
import type { Directory, File } from "#types";

const dependencies = /[\\/]node_modules[\\/]/u;

/**
 * Whether the project at `root` holds `file` itself, outside its dependencies.
 */
export async function isProjectFile(
  root: Directory,
  file: File,
): Promise<boolean> {
  const source = await realpath(file);

  return isWithin(await realpath(root), source) && !dependencies.test(source);
}
