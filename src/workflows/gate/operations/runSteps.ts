import { iterable } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";

import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import type { GateChanges, GateResult } from "#project/gate/index.ts";
import type { GateStep } from "#workflows/gate/apis/GateStep.ts";
import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";
import type { GateStepTiming } from "#workflows/gate/types/GateStepTiming.ts";
import type { StepsOutcome } from "#workflows/gate/types/StepsOutcome.ts";

interface StepOutcome {
  readonly failure: GateEntry | undefined;
  readonly warning: GateEntry | undefined;
  readonly timing: GateStepTiming;
}

async function settleStep(
  step: GateStep,
  changes: GateChanges,
): Promise<GateResult> {
  try {
    return await step.run(changes);
  } catch (error) {
    return {
      ok: false,
      output: error instanceof Error ? error.message : String(error),
    };
  }
}

async function runStep(
  group: string,
  step: GateStep,
  changes: GateChanges,
): Promise<StepOutcome> {
  const { result, duration } = await measureGateTask([group, step.name], () => {
    return settleStep(step, changes);
  });

  const name = result.name ?? step.name;

  return {
    failure: result.ok ? undefined : { step: name, output: result.output },
    warning: result.warnings === undefined || result.warnings === ""
      ? undefined
      : { step: name, output: result.warnings },
    timing: { name: step.name, duration },
  };
}

function collectOutcomes(
  group: string,
  outcomes: readonly StepOutcome[],
  duration: number,
): StepsOutcome {
  return {
    failures: filter(
      map(outcomes, ({ failure }) => failure),
      (failure) => failure !== undefined,
    ),
    warnings: filter(
      map(outcomes, ({ warning }) => warning),
      (warning) => warning !== undefined,
    ),
    timing: {
      name: group,
      duration,
      steps: map(outcomes, ({ timing }) => timing),
    },
  };
}

async function runSequentially(
  group: string,
  steps: readonly GateStep[],
  changes: GateChanges,
): Promise<StepsOutcome> {
  const {
    result: outcomes,
    duration,
  } = await measureGateTask([group], async () => {
    const ran: StepOutcome[] = [];

    for (const step of steps) {
      ran.push(await runStep(group, step, changes));
    }

    return ran;
  });

  return collectOutcomes(group, outcomes, duration);
}

async function runConcurrently(
  group: string,
  steps: readonly GateStep[],
  changes: GateChanges,
): Promise<StepsOutcome> {
  const { result: outcomes, duration } = await measureGateTask([group], () => {
    return Promise.all(
      iterable.map(steps, (step) => {
        return runStep(group, step, changes);
      }),
    );
  });

  return collectOutcomes(group, outcomes, duration);
}

/**
 * Runs `steps` as the `group` its outcome's timing names, one after another
 * unless `concurrent`, measuring the group and each step in the performance
 * timeline as `gate:<group>` and `gate:<group>:<step>`.
 */
export function runSteps(
  steps: readonly GateStep[],
  changes: GateChanges,
  { group, concurrent }: { group: string; concurrent: boolean },
): Promise<StepsOutcome> {
  return concurrent
    ? runConcurrently(group, steps, changes)
    : runSequentially(group, steps, changes);
}
