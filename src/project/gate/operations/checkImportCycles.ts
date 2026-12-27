import { join } from "@auaust/toolkit/array";

import {
  findImportCycles,
  renderImportCycles,
  type ImportReader,
} from "#batiment/structure";
import type { GateResult } from "#project/gate/ports";

/**
 * Fails on the cycles among the imports `readImports` returns, naming
 * the files of each.
 */
export async function checkImportCycles(
  readImports: ImportReader,
): Promise<GateResult> {
  const cycles = await findImportCycles(readImports);

  return cycles.length === 0
    ? { ok: true, output: "" }
    : { ok: false, output: join(renderImportCycles(cycles), "\n") };
}
