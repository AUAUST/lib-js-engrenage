import { entries } from "@auaust/toolkit/object";

import { renderReference } from "#foundation/references";
import { isBlockingFinding } from "#metalbrain/planning/issues/contract/utils/isBlockingFinding.ts";
import { renderLocalCommit } from "#metalbrain/planning/issues/contract/utils/renderLocalCommit.ts";
import type {
  IssueCheck,
  RelatedIssue,
} from "#metalbrain/planning/issues/contract/types";

interface RelatedLabels {
  readonly open: string;
  readonly local: string;
  readonly closed: string;
}

function formatRelated(
  number: number,
  repository: string,
  related: readonly RelatedIssue[],
  labels: RelatedLabels,
) {
  const groups: Record<keyof RelatedLabels, string[]> = {
    open: [],
    local: [],
    closed: [],
  };

  for (const other of related) {
    const reference = renderReference(other, repository);

    if (other.closedBy !== undefined) {
      groups.local.push(
        `${reference} (${renderLocalCommit(other.closedBy, other)})`,
      );
    } else {
      groups[other.state].push(reference);
    }
  }

  return entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(
      ([group, items]) => `#${number} ${labels[group]}: ${items.join(", ")}`,
    );
}

export function formatIssueCheck(
  number: number,
  { repository, findings, subIssues, blockedBy, towards }: IssueCheck,
): readonly string[] {
  const context = [
    ...formatRelated(number, repository, subIssues, {
      open: "has open sub-issues to walk first",
      local: "has sub-issues closed by unpushed commits",
      closed: "has sub-issues closed on GitHub",
    }),
    ...formatRelated(number, repository, blockedBy, {
      open: "is blocked by the open",
      local: "was blocked by issues closed by unpushed commits",
      closed: "was blocked by issues closed on GitHub",
    }),
    ...towards.map((commit) => {
      return `#${number} has a commit towards it: ${renderLocalCommit(commit, { repository })} ${commit.subject}`;
    }),
  ];

  const subject = context.length === 0 ? `#${number}` : `#${number} itself:`;

  const warnings = findings
    .filter((finding) => !isBlockingFinding(finding))
    .map(({ message, severity = "warning" }) => {
      return `${subject} ${severity}: ${message}`;
    });

  const blocking = findings.filter(isBlockingFinding);

  return [
    ...context,
    ...(blocking.length === 0
      ? [`${subject} ready`]
      : blocking.map(({ message }) => `${subject} ${message}`)),
    ...warnings,
  ];
}
