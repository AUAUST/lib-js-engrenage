import { readCachedIssue } from "#tools/github/issues/reads/operations/readCachedIssue";
import { resolveIssueReadContext } from "#tools/github/issues/reads/operations/resolveIssueReadContext";
import { findIssueStem } from "#tools/github/issues/reads/utils/findIssueStem";
import { resolveIssueReference } from "#tools/github/issues/reads/utils/resolveIssueReference";
import type { LoadedConfig } from "#project/config/index";
import type { IssueLocation } from "#tools/github/issues/contract/index";
import type { IssueReadContext } from "#tools/github/issues/reads/types/IssueReadContext";
import type { IssueTreeEntry } from "#tools/github/issues/reads/types/IssueTreeEntry";
import type { IssueTreeRead } from "#tools/github/issues/reads/types/IssueTreeRead";

function renderTreeReference(
  location: IssueLocation,
  context: IssueReadContext,
): string {
  return (
    findIssueStem(location, context) ??
    `${location.repository}#${location.number}`
  );
}

async function readBranch(
  context: IssueReadContext,
  location: IssueLocation,
): Promise<IssueTreeRead> {
  const read = await readCachedIssue(context, location);

  const subIssues = await Promise.all(
    read.issue.subIssues.map(
      (relation): Promise<IssueTreeEntry> | IssueTreeEntry => {
        return relation.state === "closed"
          ? {
              kind: "closed",
              reference: renderTreeReference(relation, context),
              relation,
            }
          : readBranch(context, relation);
      },
    ),
  );

  return {
    kind: "read",
    reference: renderTreeReference(location, context),
    read,
    subIssues,
  };
}

/**
 * Reads the issue `reference` names and every open sub-issue below it, at any
 * depth and in any repository, each from its cached copy; a closed sub-issue
 * stays as its parent's copy holds it, unread with everything below it.
 */
export async function readIssueTree(
  config: LoadedConfig,
  reference: string,
): Promise<IssueTreeRead> {
  const context = await resolveIssueReadContext(config);

  return readBranch(context, resolveIssueReference(reference, "read", context));
}
