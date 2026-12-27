import { join } from "@auaust/toolkit/array";

import type { ImportCycle } from "#batiment/structure/types";

export function renderImportCycle(cycle: ImportCycle): string {
  return join(cycle, " -> ");
}
