import { partSeparator } from "#tools/github/issues/contract/constants.ts";
import { renderReference } from "#tools/github/issues/contract/index.ts";
import type { IssueSearch } from "#tools/github/issues/reads/types/IssueSearch.ts";
import type { IssueSummary } from "#tools/github/issues/reads/types/IssueSummary.ts";

function renderSummary(summary: IssueSummary, repository: string): string {
  const { state, type, title, labels, parent, gist } = summary;

  return [
    `${renderReference(summary, repository)} ${state}${type === undefined ? "" : ` ${type}`}: ${title}`,
    ...(labels.length === 0 ? [] : [`labels: ${labels.join(", ")}`]),
    ...(parent === undefined
      ? []
      : [`parent: ${renderReference(parent, repository)}`]),
    ...(gist === undefined ? [] : [`gist: ${gist}`]),
  ].join(partSeparator);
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
