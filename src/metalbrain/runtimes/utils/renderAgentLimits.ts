import { formatCount } from "#metalbrain/runtimes/utils/formatCount.ts";
import type { AgentEntry } from "#metalbrain/instructions";

export function renderAgentLimits(
  agents: readonly Pick<
    AgentEntry,
    "name" | "effort" | "efforts" | "ceiling"
  >[],
): string {
  if (agents.length === 0) {
    return "No agent skills are installed.";
  }

  const lines = [
    "| Agent | Default effort | Effort by complexity | Fresh up to |",
    "| --- | --- | --- | --- |",
  ];

  for (const { name, effort = "inherited", efforts, ceiling } of agents) {
    const byComplexity = Object.entries(efforts ?? {})
      .map(([complexity, value]) => {
        return `\`${complexity}\`: ${value}`;
      })
      .join(", ");

    lines.push(
      `| \`${name}\` | ${effort} | ${byComplexity || "none"} | ${
        ceiling === undefined ? "no limit" : `${formatCount(ceiling)} context`
      } |`,
    );
  }

  return lines.join("\n");
}
