import { map } from "@auaust/toolkit/array";

import { locateIgnoreFiles } from "#tools/git/operations/locateIgnoreFiles.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The path, relative to the root, of each `ignore.files` contribution whose
 * resource is located.
 */
export async function listIgnoreFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const located = await locateIgnoreFiles(config);

  return map(located, ({ file }) => file);
}
