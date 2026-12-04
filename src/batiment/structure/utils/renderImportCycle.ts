import type { ImportCycle } from "#batiment/structure/types/ImportCycle.ts";

export function renderImportCycle(cycle: ImportCycle): string {
  return cycle.join(" -> ");
}
