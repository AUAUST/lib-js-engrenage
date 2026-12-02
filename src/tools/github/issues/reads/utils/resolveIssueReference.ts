import { parseStem } from "#tools/github/issues/reads/utils/parseStem";
import { resolveStem } from "#tools/github/issues/reads/utils/resolveStem";
import type { IssueLocation } from "#tools/github/issues/contract/index";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext";

/**
 * The issue `reference` names, as `claim` takes it.
 *
 * @throws {Error} When it names no published issue or an unknown repository.
 */
export function resolveIssueReference(
  reference: string,
  context: StemContext,
): IssueLocation {
  const parsed = parseStem(reference);

  if (parsed?.kind !== "issue") {
    throw new Error(
      `${reference}: read takes published issues, such as 123 or <repo>.123`,
    );
  }

  return {
    repository: resolveStem(parsed, context).repository,
    number: parsed.number,
  };
}
