import { readFile } from "node:fs/promises";

import { resolveDataFile } from "#foundation/data/operations/resolveDataFile.ts";
import { parseJson } from "#foundation/json";

/**
 * The parsed content of the shipped JSON file `specifier` names.
 *
 * @throws {Error} When it is missing or invalid, naming it.
 */
export async function readDataFile(specifier: string): Promise<unknown> {
  const file = resolveDataFile(specifier);

  return parseJson(await readFile(file, "utf-8"), file);
}
