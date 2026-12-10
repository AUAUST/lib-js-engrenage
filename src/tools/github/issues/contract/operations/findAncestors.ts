import { describeThrown } from "#foundation/thrown";
import { fetchIssue } from "#tools/github/issues/contract/operations/fetchIssue.ts";
import { isSameIssue } from "#tools/github/issues/contract/utils/isSameIssue.ts";
import { renderReference } from "#tools/github/issues/contract/utils/renderReference.ts";
import type {
  GithubIssue,
  IssueAccess,
  IssueFinding,
  IssueLocation,
} from "#tools/github/issues/contract/types";

export async function findAncestors(
  access: IssueAccess,
  issue: GithubIssue,
): Promise<{
  chain: (GithubIssue & { readonly repository: string })[];
  findings: IssueFinding[];
}> {
  const chain: (GithubIssue & { readonly repository: string })[] = [];
  const findings: IssueFinding[] = [];

  const seen: IssueLocation[] = [
    { repository: access.repository, number: issue.number },
  ];

  let parent = issue.parent;

  while (parent !== undefined) {
    const current = parent;

    const label = renderReference(current, access.repository);

    if (seen.some((location) => isSameIssue(location, current))) {
      findings.push({
        rule: "ancestor-cycle",
        message: `Ancestor ${label}: cyclic nearest-plan chain.`,
      });

      break;
    }

    seen.push(parent);

    let ancestor: GithubIssue;

    try {
      ancestor = await fetchIssue(
        { ...access, repository: parent.repository },
        parent.number,
      );
    } catch (error) {
      findings.push({
        rule: "ancestor-unavailable",
        message: `Ancestor ${label}: ${describeThrown(error)}`,
      });

      break;
    }

    chain.unshift({ ...ancestor, repository: parent.repository });

    if (ancestor.type === access.contractNames.types.plan) {
      break;
    }

    parent = ancestor.parent;
  }

  return { chain, findings };
}
