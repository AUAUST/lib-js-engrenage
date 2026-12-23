import { readCachedIssue } from "#metalbrain/planning/issues/reads/operations/readCachedIssue.ts";
import { resolveIssueReadContext } from "#metalbrain/planning/issues/reads/operations/resolveIssueReadContext.ts";
import { resolveIssueReference } from "#metalbrain/planning/issues/reads/utils/resolveIssueReference.ts";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { IssueRead } from "#metalbrain/planning/issues/reads/types";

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
