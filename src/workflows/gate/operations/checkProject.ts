import { filter, flatMap, includes, join, map } from "@auaust/toolkit/array";

import { loadLazy } from "#foundation/modules";
import { listCommandSteps } from "#workflows/gate/operations/listCommandSteps.ts";
import { runPhase } from "#workflows/gate/operations/runPhase.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { GateStep } from "#workflows/gate/apis";
import type { GateGroupTiming, GateRunReport } from "#workflows/gate/types";

const noChanges: GateChanges = { files: [], removed: [] };

function assertSkippable(
  skip: readonly string[],
  steps: readonly GateStep[],
): void {
  const names = new Set(map(steps, ({ name }) => name));

  const unknown = filter(skip, (name) => !names.has(name));

  if (unknown.length > 0) {
    throw new Error(
      `No whole-project check is named ${join(unknown, ", ")}; the checks are ${join([...names], ", ")}`,
    );
  }
}

/**
 * Runs each step's whole-project check but those `skip` names: the `generate`
 * stage's one after another first, ending the run when one fails, then the others
 * concurrently, beside the agents' commands, as `runPhase` runs them, recording
 * each group's timing into `groups`.
 *
 * @throws {Error} `skip` names no step with a check nor configured command.
 */
export async function checkProject(
  config: LoadedConfig,
  groups: GateGroupTiming[],
  skip: readonly string[] = [],
): Promise<Omit<GateRunReport, "timings">> {
  const contributions = await config.context.registry.contributions(
    "gate.steps",
    config,
  );

  const generators: GateStep[] = [];
  const steps: GateStep[] = [];

  for (const { entry } of contributions) {
    const { check } = entry;

    if (check === undefined) {
      continue;
    }

    (entry.stage === "generate" ? generators : steps).push({
      audience: entry.audience,
      name: entry.name,
      exclusive: entry.exclusive === true,
      async run() {
        const run = await loadLazy(check);

        return run(config);
      },
    });
  }

  const configured = await listCommandSteps(config);

  assertSkippable(skip, [...generators, ...steps, ...configured]);

  function kept(step: GateStep): boolean {
    return !includes(skip, step.name);
  }

  const generating = filter(generators, kept);
  const checking = filter(steps, kept);
  const commands = filter(configured, kept);

  const generateOutcome = await runSteps(generating, noChanges, {
    group: "generate",
    concurrent: false,
  });

  groups.push(generateOutcome.timing);

  if (generateOutcome.failures.length > 0) {
    return {
      failures: generateOutcome.failures,
      warnings: [],
      checked: { scope: "project", reused: false },
    };
  }

  const { reports, timings } = await runPhase(
    [
      {
        group: "checks",
        steps: checking,
        concurrent: true,
      },
      {
        group: "commands",
        steps: commands,
        concurrent: false,
      },
    ],
    noChanges,
  );

  groups.push(...timings);

  return {
    failures: flatMap(reports, ({ failures }) => failures),
    warnings: [],
    checked: { scope: "project", reused: false },
  };
}
