import { parseRepository, type WorkReference } from "#foundation/references";
import {
  findIssueStem,
  type StemContext,
} from "#metalbrain/planning/issues/reads";

/**
 * Whether `reference` names by its full name a repository neither current nor
 * registered, which running text keeps as written since GitHub links it.
 */
export function isForeignReference(
  reference: WorkReference,
  context: StemContext,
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
