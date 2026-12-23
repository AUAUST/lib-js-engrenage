import { isArray } from "@auaust/toolkit";
import { entries } from "@auaust/toolkit/object";

import { renderReference } from "#foundation/references";
import { listIssueLogs } from "#metalbrain/planning/issues/reads/utils/listIssueLogs.ts";
import { listIssueSections } from "#metalbrain/planning/issues/reads/utils/listIssueSections.ts";
import type {
  CachedRelation,
  IssueRead,
} from "#metalbrain/planning/issues/reads/types";

function renderList(name: string, lines: readonly string[]): readonly string[] {
  return lines.length === 0
    ? [`${name}: none`]
    : [`${name}:`, ...lines.map((line) => `- ${line}`)];
}

/**
 * The issue's gist, one fact per line, naming its planning logs and its sections
 * with their line counts.
 */
export function renderIssueGist(read: IssueRead): string {
  const { issue, draft = "none" } = read;

  function renderRelation(relation: CachedRelation) {
    return `${renderReference(relation, issue.repository)} ${relation.state}: ${relation.title}`;
  }

  return [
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
      listIssueLogs(read).map(({ name }) => name),
    ),
    ...renderList(
      "sections",
      listIssueSections(read).map(({ name, start, end }) => {
        return `${name} (${end - start + 1} lines)`;
      }),
    ),
    `draft: ${draft}`,
  ].join("\n");
}
