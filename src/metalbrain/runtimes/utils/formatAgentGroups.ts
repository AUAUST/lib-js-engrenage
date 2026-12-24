import { formatMarkdownTable } from "#foundation/markdown";
import { formatAgentCost } from "#metalbrain/runtimes/utils/formatAgentCost.ts";
import { formatCount } from "#metalbrain/runtimes/utils/formatCount.ts";
import { priceAgentUsage } from "#metalbrain/runtimes/utils/priceAgentUsage.ts";
import { weighAgentUsage } from "#metalbrain/runtimes/utils/weighAgentUsage.ts";
import type { ModelFacts } from "#metalbrain/hooks";
import type { AgentGroupEntry } from "#metalbrain/runtimes/types";

export function formatAgentGroups(
  label: string,
  entries: readonly AgentGroupEntry[],
  facts: ModelFacts,
): string {
  const groups = Map.groupBy(entries, ({ group }) => group);

  const rows = [...groups]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([group, members]) => {
      const usage = members.flatMap((member) => member.usage);

      return [
        group,
        String(new Set(members.map((member) => member.run)).size),
        String(usage.reduce((sum, entry) => sum + entry.calls, 0)),
        formatCount(weighAgentUsage(usage)),
        formatAgentCost(priceAgentUsage(facts, usage)),
      ];
    });

  return formatMarkdownTable([label, "Runs", "Calls", "Units", "Cost"], rows);
}
