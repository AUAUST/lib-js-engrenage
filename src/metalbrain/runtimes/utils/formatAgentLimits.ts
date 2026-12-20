import { formatMarkdownTable } from "#foundation/markdown";
import { formatCount } from "#metalbrain/runtimes/utils/formatCount.ts";
import { weighAgentUsage } from "#metalbrain/runtimes/utils/weighAgentUsage.ts";
import type { AgentProgress, AgentRun } from "#metalbrain/runtimes/types";

const groups = ["within limit", "past limit", "no limit recorded"] as const;

function findGroup({ thoroughness }: AgentRun): (typeof groups)[number] {
  if (thoroughness === undefined) {
    return "no limit recorded";
  }

  return thoroughness.warnings.length === 0 ? "within limit" : "past limit";
}

/**
 * The issues closed and advanced per million units by the runs briefed on
 * issues, between those that stayed within their thoroughness limit and those
 * that went past it.
 */
export function formatAgentLimits(
  progress: ReadonlyMap<AgentRun, AgentProgress>,
): string {
  const byGroup = Map.groupBy(progress, ([run]) => findGroup(run));

  const rows = groups.map((group) => {
    const members = byGroup.get(group) ?? [];

    const units = weighAgentUsage(members.flatMap(([run]) => run.models));

    const closed = members.reduce((sum, [, { closes }]) => {
      return sum + closes.length;
    }, 0);

    const advanced = members.reduce((sum, [, { towards }]) => {
      return sum + towards.length;
    }, 0);

    return [
      group,
      String(members.length),
      String(closed),
      String(advanced),
      String(members.filter(([, { stalled }]) => stalled).length),
      formatCount(units),
      units === 0 ? "-" : (closed / (units / 1e6)).toFixed(2),
    ];
  });

  return formatMarkdownTable(
    [
      "Thoroughness",
      "Runs",
      "Closed",
      "Advanced",
      "Stalled",
      "Units",
      "Closes per M units",
    ],
    rows,
  );
}
