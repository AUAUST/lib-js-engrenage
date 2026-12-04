import { map } from "@auaust/toolkit/array";

import { formatDuration } from "#nexus/reports/index.ts";
import { listStageGroups } from "#workflows/gate/utils/listStageGroups.ts";
import type { GateTimings } from "#workflows/gate/types/GateTimings.ts";

/**
 * The run's total on one line, followed by the duration of each stage group that
 * ran unless an earlier run was `reused`.
 */
export function formatGateTimings(
  { groups, duration }: GateTimings,
  { reused = false }: { reused?: boolean } = {},
): string {
  const stages = listStageGroups(groups);

  const total = `Duration ${formatDuration(duration)}`;

  if (reused || stages.length === 0) {
    return total;
  }

  const parts = map(stages, (group) => {
    return `${group.name} ${formatDuration(group.duration)}`;
  });

  return `${total} (${parts.join(", ")})`;
}
