import { pathToFileURL } from "node:url";

import { resolveDataFile } from "#foundation/data/operations/resolveDataFile.ts";

/**
 * The root of an installed package, slash-terminated.
 */
export function resolvePackageRoot(name: string): URL {
  return new URL(".", pathToFileURL(resolveDataFile(`${name}/package.json`)));
}
