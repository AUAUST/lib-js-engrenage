import { readFile } from "node:fs/promises";
import { findPackageJSON } from "node:module";
import { dirname, join } from "node:path";

import type { File } from "#types";

/**
 * Reads the JSON `file`, relative to the root of the package holding this module,
 * whatever that package's name.
 */
export async function readShippedJson(file: File): Promise<unknown> {
  const manifest = findPackageJSON(import.meta.url);

  if (manifest === undefined) {
    throw new Error(
      `Cannot read ${file}: no package.json above ${import.meta.url}`,
    );
  }

  return JSON.parse(await readFile(join(dirname(manifest), file), "utf-8"));
}
