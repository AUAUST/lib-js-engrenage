import { issueCacheLifetime } from "#tools/github/issues/reads/constants.ts";
import { createIssueCache } from "#tools/github/issues/reads/operations/createIssueCache.ts";
import { findIssueStem } from "#tools/github/issues/reads/utils/findIssueStem.ts";
import { locateDraft } from "#tools/github/issues/reads/utils/locateDraft.ts";
import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";
import type { IssueReadContext } from "#tools/github/issues/reads/types/IssueReadContext.ts";

/**
 * Reads the issue at `location` from its cached copy, fetching or refreshing the
 * copy once it is older than the cache lifetime.
 */
export async function readCachedIssue(
  context: IssueReadContext,
  location: IssueLocation,
): Promise<IssueRead> {
  const cache = createIssueCache(context);

  const stored = await cache.read(location);

  const copy = (
    stored !== undefined && Date.now() - stored.refreshed < issueCacheLifetime
  )
    ? stored
    : await cache.refresh(location, stored, { conditional: true });

  const stem = findIssueStem(location, context);

  const draft = stem === undefined ? undefined : locateDraft(stem);

  return {
    ...cache.locate(location, copy),
    issue: copy.issue,
    body: copy.body,
    draft: draft !== undefined && (await context.filesystem.exists(draft))
      ? draft
      : undefined,
  };
}
