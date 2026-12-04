import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { StructureDiagnostic } from "#batiment/report";
import type { ResolvedStructure } from "#batiment/structure/types";

const addressCollisionCodes: ReadonlySet<
  StructureDiagnostic["code"]
> = new Set(["shared-structure-path", "qualified-address-collision"] as const);

/**
 * The diagnostics of members the structure gives one address, which no alias
 * table can hold both of.
 */
export function listAddressCollisions(
  structure: ResolvedStructure,
): StructureDiagnostic[] {
  return flatMap(values(structure), (namespace) => {
    return (namespace?.diagnostics ?? []).filter(({ code }) => {
      return addressCollisionCodes.has(code);
    });
  });
}
