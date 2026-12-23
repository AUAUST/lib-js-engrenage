import { findShortName } from "#foundation/references";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { StemContext } from "#metalbrain/planning/issues/reads/types";

/**
 * The stem `read` and `claim` take for the issue at `location`; `undefined` when
 * its repository is neither the current one nor registered.
 */
export function findIssueStem(
  { repository, number }: IssueLocation,
  context: StemContext,
): string | undefined {
  if (repository.toLowerCase() === context.repository?.toLowerCase()) {
    return String(number);
  }

  const short = findShortName(repository, context.registry);

  return short === undefined ? undefined : `${short}.${number}`;
}
