import { indexRoleName } from "#batiment/roles/constants.ts";
import { checkBoundary } from "#batiment/structure/utils/checkBoundary.ts";
import type {
  BoundaryViolation,
  ImportEdge,
  ImportGrants,
} from "#batiment/structure/types";

// @debt the rule split follows the target's kind rather than the broken relation, so either rule can report any boundary cause
export function checkLayers(
  { importer, target, resolved, kind }: ImportEdge,
  grants: ImportGrants,
): BoundaryViolation | undefined {
  if (
    importer === undefined ||
    target === undefined ||
    (resolved?.kind !== "relative" && resolved?.kind !== "alias")
  ) {
    return;
  }

  return target.kind === "domain" && target.role === indexRoleName
    ? checkBoundary(importer, target, kind, grants)
    : undefined;
}
