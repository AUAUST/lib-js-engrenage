import { agentProgressNote } from "#metalbrain/runtimes/constants";
import { formatAgentGroups } from "#metalbrain/runtimes/utils/formatAgentGroups.ts";
import { formatAgentLimits } from "#metalbrain/runtimes/utils/formatAgentLimits.ts";
import type { ModelFacts } from "#metalbrain/hooks";
import type { AgentProgress, AgentRun } from "#metalbrain/runtimes/types";

export function formatAgentAggregate(
  runs: readonly AgentRun[],
  facts: ModelFacts,
  progress: ReadonlyMap<AgentRun, AgentProgress>,
): string {
  const byRole = runs.map((run) => {
    return {
      run,
      group: run.role,
      usage: run.models,
    };
  });

  const byModel = runs.flatMap((run) => {
    return run.models.map((entry) => {
      return {
        run,
        group: entry.model,
        usage: [entry],
      };
    });
  });

  const byDay = runs.map((run) => {
    return {
      run,
      group: run.started?.slice(0, 10) ?? "?",
      usage: run.models,
    };
  });

  return [
    formatAgentGroups("Role", byRole, facts),
    formatAgentGroups("Model", byModel, facts),
    formatAgentGroups("Day", byDay, facts),
    agentProgressNote,
    formatAgentLimits(progress),
  ].join("\n\n");
}
