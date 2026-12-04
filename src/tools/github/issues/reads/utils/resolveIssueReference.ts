import { parseStem } from "#tools/github/issues/reads/utils/parseStem.ts";
import { resolveStem } from "#tools/github/issues/reads/utils/resolveStem.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext.ts";

/**
 * The issue `reference` names, as `claim` takes it, for `command`.
 *
 * @throws {Error} When it names no published issue or an unknown repository.
 */
export function resolveIssueReference(
  reference: string,
  command: string,
  context: StemContext,
): IssueLocation {
  const parsed = parseStem(reference);

  if (parsed?.kind !== "issue") {
    throw new Error(
      `${reference}: ${command} takes published issues, such as 123 or <repo>.123`,
    );
  }

  return {
    repository: resolveStem(parsed, context).repository,
    number: parsed.number,
  };
}
