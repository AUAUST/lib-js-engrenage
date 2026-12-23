import { assemble } from "@auaust/toolkit/array";

import {
  isSameIssue,
  readPlanningLog,
  renderPlanningLog,
  type IssueLocation,
} from "#metalbrain/planning/issues/contract";
import {
  refreshIssue,
  type IssueWriteRecorder,
} from "#metalbrain/planning/issues/reads";
import { writeIssueComment } from "#metalbrain/planning/issues/writes";
import type { GithubClient } from "#metalbrain/planning/issues/api";
import type { PlanLog } from "#metalbrain/planning/issues/drafts/types";

/**
 * `logs` gathered by plan, then by log name in first-seen order, their lines
 * concatenated in the order given.
 */
function groupLogs(logs: readonly PlanLog[]) {
  const plans: { plan: IssueLocation; logs: Map<string, string[]> }[] = [];

  for (const { plan, name, lines } of logs) {
    let entry = plans.find((known) => isSameIssue(known.plan, plan));

    if (entry === undefined) {
      entry = { plan, logs: new Map() };

      plans.push(entry);
    }

    entry.logs.set(name, assemble(entry.logs.get(name), lines));
  }

  return plans;
}

/**
 * Appends each log's new lines to its plan's one comment opening with the log's
 * name, posting it when absent, read from GitHub at that moment since an edit
 * replaces the whole comment; a comment gaining no line stays unwritten.
 */
export async function writePlanningLogs(
  client: GithubClient,
  logs: readonly PlanLog[],
  wrote: IssueWriteRecorder,
): Promise<void> {
  for (const { plan, logs: named } of groupLogs(logs)) {
    const copy = await refreshIssue(
      { repository: plan.repository, client },
      plan.number,
      undefined,
    );

    if (copy === undefined) {
      throw new Error(
        `${plan.repository}#${plan.number}: GitHub sent no issue`,
      );
    }

    for (const [name, lines] of named) {
      const comment = copy.comments
        .map(({ id, body }) => {
          return { id, log: readPlanningLog(body) };
        })
        .find(({ log }) => log?.name === name);

      const held = comment?.log?.lines ?? [];

      const added = [...new Set(lines)].filter((line) => !held.includes(line));

      if (added.length === 0) {
        continue;
      }

      wrote(plan);

      await writeIssueComment(client, plan, {
        body: renderPlanningLog({ name, lines: [...held, ...added] }),
        edit: comment?.id,
      });
    }
  }
}
