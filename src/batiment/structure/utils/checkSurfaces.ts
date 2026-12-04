import { indexRoleName } from "#batiment/roles/constants.ts";
import { checkBoundary } from "#batiment/structure/utils/checkBoundary.ts";
import { isEntryReference } from "#batiment/structure/utils/isEntryReference.ts";
import type { BoundaryViolation } from "#batiment/structure/types/BoundaryViolation.ts";
import type { ImportEdge } from "#batiment/structure/types/ImportEdge.ts";
import type { ImportGrants } from "#batiment/structure/types/ImportGrants.ts";

// @debt the rule split follows the target's kind rather than the broken relation, so either rule can report any boundary cause
export function checkSurfaces(
  edge: ImportEdge,
  grants: ImportGrants,
): BoundaryViolation | undefined {
  const { importer, target, resolved, kind } = edge;

  if (
    isEntryReference(edge, grants.entries) ||
    importer === undefined ||
    target === undefined ||
    (resolved?.kind !== "relative" && resolved?.kind !== "alias")
  ) {
    return;
  }

  return target.kind === "role" ||
    (target.role !== undefined && target.role !== indexRoleName)
    ? checkBoundary(importer, target, kind, grants)
    : undefined;
}
