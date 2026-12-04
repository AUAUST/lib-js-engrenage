import { filter } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { gateBookkeepingGroups } from "#workflows/gate/constants.ts";
import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming.ts";

/**
 * The `groups` that ran steps, in the order they started, leaving out the
 * gate's own bookkeeping.
 */
export function listStageGroups(
  groups: readonly GateGroupTiming[],
): GateGroupTiming[] {
  const bookkeeping: readonly string[] = values(gateBookkeepingGroups);

  return filter(groups, ({ name, steps }) => {
    return steps.length > 0 && !bookkeeping.includes(name);
  });
}
