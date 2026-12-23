import { findGraphCycles } from "#batiment/scopes";
import type { ImportReader } from "#batiment/structure/ports";
import type { ImportCycle } from "#batiment/structure/types";

/**
 * The shortest cycle through the first file of each group of files importing
 * each other among the imports `readImports` returns, sorted by that file.
 */
export async function findImportCycles(
  readImports: ImportReader,
): Promise<ImportCycle[]> {
  return findGraphCycles(await readImports());
}
