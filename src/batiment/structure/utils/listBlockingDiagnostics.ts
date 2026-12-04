import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { StructureDiagnostic } from "#batiment/report/index.ts";
import type { ResolvedStructure } from "#batiment/structure/types/ResolvedStructure.ts";

export function listBlockingDiagnostics(
  structure: ResolvedStructure,
): StructureDiagnostic[] {
  return flatMap(values(structure), (namespace) => {
    return (namespace?.diagnostics ?? []).filter(({ blocking }) => {
      return blocking === true;
    });
  });
}
