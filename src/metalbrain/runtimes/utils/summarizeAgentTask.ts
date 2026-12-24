import { defined } from "@auaust/toolkit/object";

import { renderReference } from "#foundation/references";
import { backlog } from "#metalbrain/backlog/constants";
import { mainAgent } from "#metalbrain/hooks/constants";
import { parseRecordId } from "#metalbrain/records";
import { reportMarkers } from "#metalbrain/runtimes/constants";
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
 * Reads a run's task from its brief's opening lines and its final report.
 */
export async function summarizeAgentTask(
  { agent }: Pick<AgentRun, "agent">,
  { brief = "", report }: Pick<AgentTranscript, "brief" | "report">,
  parseIssue: IssueParser,
): Promise<AgentTask> {
  const locations = await Promise.all(
    readBriefLines(brief, "Issue").map(parseIssue),
  );

  const issues = locations
    .filter((location) => location !== undefined)
    .map((location) => renderReference(location));

  const draft = readBriefLines(brief, "Draft").find((value) => value !== "");

  const entries = readBriefLines(brief, "Backlog").filter((entry) => {
    return parseRecordId(entry)?.namespace === backlog.namespace;
  });

  return {
    ...defined({ draft }),
    ...(issues.length === 0 ? {} : { issues }),
    ...(entries.length === 0 ? {} : { backlog: entries }),
    ...(agent === mainAgent ? {} : { outcome: findOutcome(report) }),
  };
}
