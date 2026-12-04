import type { ImportCycle } from "#batiment/structure/types";

export function renderImportCycle(cycle: ImportCycle): string {
  return cycle.join(" -> ");
}
