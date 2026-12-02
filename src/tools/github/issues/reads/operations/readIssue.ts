import { readCachedIssue } from "#tools/github/issues/reads/operations/readCachedIssue";
import { resolveIssueReadContext } from "#tools/github/issues/reads/operations/resolveIssueReadContext";
import { resolveIssueReference } from "#tools/github/issues/reads/utils/resolveIssueReference";
import type { LoadedConfig } from "#project/config/index";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";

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
