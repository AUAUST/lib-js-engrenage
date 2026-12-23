import { parseRepository, type WorkReference } from "#foundation/references";
import { findIssueStem } from "#metalbrain/planning/issues/reads";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * Whether `reference` names by its full name a repository neither current nor
 * registered, which running text keeps as written since GitHub links it.
 */
export function isForeignReference(
  reference: WorkReference,
  context: Pick<DraftsContext, "repository" | "registry">,
): boolean {
  if (reference.kind === "draft" || reference.repository === undefined) {
    return false;
  }

  const repository = parseRepository(reference.repository);

  return (
    repository !== undefined &&
    findIssueStem({ repository, number: reference.number }, context) ===
      undefined
  );
}
