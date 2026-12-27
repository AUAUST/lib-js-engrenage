import { filter, flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { StructureDiagnostic } from "#batiment/report";
import type { ResolvedStructure } from "#batiment/structure/types";

export function listBlockingDiagnostics(
  structure: ResolvedStructure,
): StructureDiagnostic[] {
  return flatMap(values(structure), (namespace) => {
    return filter(namespace?.diagnostics ?? [], ({ blocking }) => {
      return blocking === true;
    });
  });
}
