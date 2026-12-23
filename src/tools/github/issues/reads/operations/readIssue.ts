import { readCachedIssue } from "#tools/github/issues/reads/operations/readCachedIssue.ts";
import { resolveIssueReadContext } from "#tools/github/issues/reads/operations/resolveIssueReadContext.ts";
import { resolveIssueReference } from "#tools/github/issues/reads/utils/resolveIssueReference.ts";
import type { PlanningHost } from "#tools/github/issues/host";
import type { IssueRead } from "#tools/github/issues/reads/types";

/**
 * Reads the issue `reference` names, as `claim` takes it, from its cached copy.
 */
export async function readIssue(
  host: PlanningHost,
  reference: string,
): Promise<IssueRead> {
  const context = await resolveIssueReadContext(host);

  return readCachedIssue(
    context,
    resolveIssueReference(reference, "read", context),
  );
}
