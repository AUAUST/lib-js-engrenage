import { assemble } from "@auaust/toolkit/array";

import { renderReference } from "#foundation/references";
import { partSeparator } from "#metalbrain/planning/issues/contract/constants";
import type {
  IssueSearch,
  IssueSummary,
} from "#metalbrain/planning/issues/reads/types";

function renderSummary(summary: IssueSummary, repository: string): string {
  const { state, type, title, labels, parent, gist } = summary;

  return assemble(
    [
      `${renderReference(summary, repository)} ${state}${type === undefined ? "" : ` ${type}`}: ${title}`,
    ],
    labels.length !== 0 && [`labels: ${labels.join(", ")}`],
    parent !== undefined && [`parent: ${renderReference(parent, repository)}`],
    gist !== undefined && [`gist: ${gist}`],
  ).join(partSeparator);
}

/**
 * One line per issue found, or the line stating that none matched.
 */
export function renderIssueSearch({
  repository,
  query,
  state,
  issues,
}: IssueSearch): string {
  if (issues.length === 0) {
    const issue = state === "all" ? "issue" : `${state} issue`;

    return query === undefined
      ? `${repository} has no ${issue}`
      : `No ${issue} of ${repository} matched \`${query}\``;
  }

  return issues
    .map((summary) => {
      return renderSummary(summary, repository);
    })
    .join("\n");
}
