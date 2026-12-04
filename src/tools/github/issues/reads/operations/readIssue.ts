import { readCachedIssue } from "#tools/github/issues/reads/operations/readCachedIssue.ts";
import { resolveIssueReadContext } from "#tools/github/issues/reads/operations/resolveIssueReadContext.ts";
import { resolveIssueReference } from "#tools/github/issues/reads/utils/resolveIssueReference.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";

/**
 * Reads the issue `reference` names, as `claim` takes it, from its cached copy.
 */
export async function readIssue(
  config: LoadedConfig,
  reference: string,
): Promise<IssueRead> {
  const context = await resolveIssueReadContext(config);

  return readCachedIssue(
    context,
    resolveIssueReference(reference, "read", context),
  );
}
