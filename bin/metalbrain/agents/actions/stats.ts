import { getRunContext } from "@auaust/extendo";

import {
  formatAgentAggregate,
  formatAgentOutcomes,
  formatAgentRuns,
  listAgentSessions,
  readAgentProgress,
  readAgentRuns,
  readModelFacts,
  reconcileClaudeRuns,
  resolveMainWorktree,
  type AgentRun,
} from "#metalbrain/runtimes";
import { claudeSessionVariable } from "#metalbrain/runtimes/constants";
import {
  createAgentCommitLister,
  createIssueParser,
  createReferenceContext,
} from "#tools/metalbrain";
import { loadValidatedConfig } from "#workflows/config";

function selectSince(
  runs: readonly AgentRun[],
  since: string | undefined,
): readonly AgentRun[] {
  if (since === undefined) {
    return runs;
  }

  const start = Date.parse(since);

  if (Number.isNaN(start)) {
    throw new TypeError(`Invalid date for --since: ${since}`);
  }

  return runs.filter((run) => {
    return run.started !== undefined && Date.parse(run.started) >= start;
  });
}

function selectSession(
  runs: readonly AgentRun[],
  requested: string | undefined,
): { session: string; selected: readonly AgentRun[] } {
  const latest = runs
    .toSorted((left, right) => {
      return (right.ended ?? "").localeCompare(left.ended ?? "");
    })
    .at(0)?.session;

  const session = requested ?? process.env[claudeSessionVariable] ?? latest;

  const selected = runs.filter((run) => run.session === session);

  if (session === undefined || selected.length === 0) {
    throw new Error(
      session === undefined
        ? "No agent run recorded"
        : `No agent run recorded for session ${session}`,
    );
  }

  return { session, selected };
}

export default async function (
  requested: string | undefined,
  {
    all,
    since,
    outcome,
  }: { all: boolean; since?: string | undefined; outcome: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(
    await resolveMainWorktree(process.cwd()),
    { reporter },
  );

  const resources = await config.resolve("resources");

  const directory = resources.path("agents.stats");

  await reconcileClaudeRuns(directory, await listAgentSessions(directory), {
    parseIssue: createIssueParser(
      createReferenceContext(config.context.root, () => config),
    ),
    warn(message) {
      reporter.warn(message);
    },
  });

  const runs = await readAgentRuns(directory, {
    warn(message) {
      reporter.warn(message);
    },
  });

  const [facts, progress] = await Promise.all([
    readModelFacts(),
    readAgentProgress(
      runs,
      createAgentCommitLister(config.context.root, config),
    ),
  ]);

  if (all || outcome || since !== undefined) {
    const selected = selectSince(runs, since);

    if (selected.length === 0) {
      throw new Error("No agent run recorded");
    }

    const report = outcome
      ? formatAgentOutcomes(selected, facts)
      : formatAgentAggregate(selected, facts, progress);

    reporter.log(
      `${since === undefined ? "Every session" : `Since ${since}`}\n\n${report}`,
    );

    return;
  }

  const { session, selected } = selectSession(runs, requested);

  reporter.log(
    `Session ${session}\n\n${formatAgentRuns(selected, facts, progress)}`,
  );
}
