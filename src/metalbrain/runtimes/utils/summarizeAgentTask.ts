import { defined } from "@auaust/toolkit/object";

import { renderReference } from "#foundation/references";
import { backlog } from "#metalbrain/backlog/constants";
import { parseRecordId } from "#metalbrain/records";
import { mainAgent, reportMarkers } from "#metalbrain/runtimes/constants";
import { readBriefLines } from "#metalbrain/runtimes/utils/readBriefLines.ts";
import type { IssueParser } from "#metalbrain/runtimes/ports";
import type {
  AgentOutcome,
  AgentRun,
  AgentTask,
  AgentTranscript,
} from "#metalbrain/runtimes/types";

const decorationPattern = /^[\s#>*_`]+/u;

function findOutcome(report: string | undefined): AgentOutcome {
  if (report === undefined) {
    return "unreported";
  }

  const opening = report.replace(decorationPattern, "");

  const marked = reportMarkers.find(({ marker }) => {
    return opening.startsWith(marker);
  });

  return marked?.outcome ?? "completion";
}

/**
 * Reads a run's task from its brief's opening lines, its first `Issue:` line
 * naming its own issue and the others those whose remainders it carries.
 */
export async function summarizeAgentTask(
  { agent }: Pick<AgentRun, "agent">,
  { brief = "", report }: Pick<AgentTranscript, "brief" | "report">,
  parseIssue: IssueParser,
): Promise<AgentTask> {
  const locations = await Promise.all(
    readBriefLines(brief, "Issue").map(parseIssue),
  );

  const [issue, ...others] = locations.map((location) => {
    return location === undefined ? undefined : renderReference(location);
  });

  const carried = others.filter((reference) => reference !== undefined);

  const draft = readBriefLines(brief, "Draft").find((value) => value !== "");

  const entries = readBriefLines(brief, "Backlog").filter((entry) => {
    return parseRecordId(entry)?.namespace === backlog.namespace;
  });

  return {
    ...defined({ issue, draft }),
    ...(carried.length === 0 ? {} : { carried }),
    ...(entries.length === 0 ? {} : { backlog: entries }),
    ...(agent === mainAgent ? {} : { outcome: findOutcome(report) }),
  };
}
