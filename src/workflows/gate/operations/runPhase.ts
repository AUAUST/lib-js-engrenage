import { map, partition } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import type { GateChanges } from "#project/gate";
import type { GateStep } from "#workflows/gate/apis";
import type {
  GateGroupTiming,
  GateReport,
  PhaseGroup,
  PhaseOutcome,
} from "#workflows/gate/types";

function isExclusive({ exclusive }: GateStep): boolean {
  return exclusive === true;
}

/**
 * Runs the shared steps of every group at once, each group as `runSteps` runs
 * it; once they settle, each exclusive step alone, in order, timed under the
 * group `<group> alone`.
 */
export async function runPhase(
  groups: readonly PhaseGroup[],
  changes: GateChanges,
): Promise<PhaseOutcome> {
  const ran = await awaitAll(
    map(groups, async ({ group, steps, concurrent }) => {
      const [exclusive, shared] = partition(steps, isExclusive);

      const outcome = await runSteps(shared, changes, { group, concurrent });

      return {
        group,
        exclusive,
        outcome,
      };
    }),
  );

  const reports: GateReport[] = [];
  const timings: GateGroupTiming[] = map(ran, ({ outcome }) => outcome.timing);

  for (const { group, exclusive, outcome } of ran) {
    if (exclusive.length === 0) {
      reports.push(outcome);

      continue;
    }

    const alone = await runSteps(exclusive, changes, {
      group: `${group} alone`,
      concurrent: false,
    });

    reports.push({
      failures: [...outcome.failures, ...alone.failures],
      warnings: [...outcome.warnings, ...alone.warnings],
    });

    timings.push(alone.timing);
  }

  return { reports, timings };
}
