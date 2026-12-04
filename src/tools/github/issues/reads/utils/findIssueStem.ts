import { findShortName } from "#tools/github/issues/reads/utils/findShortName.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { StemContext } from "#tools/github/issues/reads/types/StemContext.ts";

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

  const short = findShortName(repository, context);

  return short === undefined ? undefined : `${short}.${number}`;
}
