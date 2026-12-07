import { defined } from "@auaust/toolkit/object";

import { backlog } from "#metalbrain/backlog/constants";
import { parseRecordId } from "#metalbrain/records";
import { mainAgent, reportMarkers } from "#metalbrain/runtimes/constants";
import type { IssueFinder } from "#metalbrain/runtimes/ports";
import type {
  AgentOutcome,
  AgentRun,
  AgentTask,
  AgentTranscript,
} from "#metalbrain/runtimes/types";

const headerPattern = /^[A-Z][\w-]*:/u;

const draftPattern = /^Draft:[ \t]*(\S.*?)[ \t]*$/u;

const backlogPattern = /^Backlog:[ \t]*(\S+)[ \t]*$/u;

const decorationPattern = /^[\s#>*_`]+/u;

function readHeaders(brief: string): readonly string[] {
  const lines = brief.split(/\r?\n/u);

  const end = lines.findIndex((line) => !headerPattern.test(line));

  return end === -1 ? lines : lines.slice(0, end);
}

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

export function summarizeAgentTask(
  { agent }: Pick<AgentRun, "agent">,
  { brief, report }: Pick<AgentTranscript, "brief" | "report">,
  findIssue: IssueFinder,
): AgentTask {
  const headers = brief === undefined ? [] : readHeaders(brief);

  const issue = brief === undefined ? undefined : findIssue(brief);

  const draft = headers
    .map((line) => {
      return draftPattern.exec(line)?.[1];
    })
    .find((path) => path !== undefined);

  const entries = headers
    .map((line) => {
      return backlogPattern.exec(line)?.[1];
    })
    .filter((entry) => entry !== undefined)
    .filter((entry) => {
      return parseRecordId(entry)?.namespace === backlog.namespace;
    });

  return {
    ...(issue === undefined
      ? {}
      : { issue: `${issue.repository}#${issue.number}` }),
    ...defined({ draft }),
    ...(entries.length === 0 ? {} : { backlog: entries }),
    ...(agent === mainAgent ? {} : { outcome: findOutcome(report) }),
  };
}
