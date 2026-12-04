import { isArray } from "@auaust/toolkit";
import { entries } from "@auaust/toolkit/object";

import { renderReference } from "#tools/github/issues/contract/index.ts";
import { listIssueLogs } from "#tools/github/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#tools/github/issues/reads/utils/listIssueSections.ts";
import type { CachedRelation } from "#tools/github/issues/reads/types/CachedRelation.ts";
import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead.ts";

function renderList(name: string, lines: readonly string[]): readonly string[] {
  return lines.length === 0
    ? [`${name}: none`]
    : [`${name}:`, ...lines.map((line) => `- ${line}`)];
}

/**
 * The copy's path and the issue's gist, one fact per line.
 */
export function renderIssueGist(read: IssueRead): string {
  const { file, issue, draft = "none" } = read;

  function renderRelation(relation: CachedRelation) {
    return `${renderReference(relation, issue.repository)} ${relation.state}: ${relation.title}`;
  }

  return [
    file,
    `${issue.repository}#${issue.number}: ${issue.title}`,
    `state: ${issue.state}${issue.stateReason === undefined ? "" : ` (${issue.stateReason})`}`,
    `type: ${issue.type ?? "none"}`,
    `labels: ${issue.labels.join(", ") || "none"}`,
    ...renderList(
      "fields",
      entries(issue.fields).map(([name, value]) => {
        return `${name}: ${isArray(value) ? value.join(", ") : value}`;
      }),
    ),
    `parent: ${issue.parent === undefined ? "none" : renderReference(issue.parent, issue.repository)}`,
    ...renderList("sub-issues", issue.subIssues.map(renderRelation)),
    ...renderList("blocked by", issue.blockedBy.map(renderRelation)),
    `comments: ${read.comments.length}`,
    ...renderList(
      "logs",
      listIssueLogs(read).map(({ name, comment }) => {
        return `${name}: ${comment.file}`;
      }),
    ),
    ...renderList(
      "sections",
      listIssueSections(read).map(({ name, start, end }) => {
        return `${name}: ${start}-${end}`;
      }),
    ),
    `draft: ${draft}`,
  ].join("\n");
}
