import { loadLazy } from "#foundation/modules/index";
import { listCommandSteps } from "#workflows/gate/operations/listCommandSteps";
import { runSteps } from "#workflows/gate/operations/runSteps";
import { coverSteps } from "#workflows/gate/utils/coverSteps";
import type { LoadedConfig } from "#project/config/index";
import type { GateStep } from "#workflows/gate/apis/GateStep";
import type { GateChanges } from "#workflows/gate/types/GateChanges";
import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming";
import type { GateRunReport } from "#workflows/gate/types/GateRunReport";

const noChanges: GateChanges = { files: [], removed: [] };

function assertSkippable(
  skip: readonly string[],
  steps: readonly GateStep[],
): void {
  const names = new Set(steps.map(({ name }) => name));

  const unknown = skip.filter((name) => !names.has(name));

  if (unknown.length > 0) {
    throw new Error(
      `No whole-project check is named ${unknown.join(", ")}; the checks are ${[...names].join(", ")}`,
    );
  }
}

/**
 * Runs each step's whole-project check but those `skip` names: the `generate`
 * stage's one after another first, ending the run when one fails, then the
 * others concurrently, beside the agents' commands, recording each group's
 * timing into `groups`.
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
      async run() {
        const run = await loadLazy(check);

        return run(config);
      },
    });
  }

  const configured = await listCommandSteps(config);

  assertSkippable(skip, [...generators, ...steps, ...configured]);

  function kept(step: GateStep): boolean {
    return !skip.includes(step.name);
  }

  const generating = generators.filter(kept);
  const checking = steps.filter(kept);
  const commands = configured.filter(kept);

  const generateOutcome = await runSteps(generating, noChanges, {
    group: "generate",
    concurrent: false,
  });

  groups.push(generateOutcome.timing);

  if (generateOutcome.failures.length > 0) {
    return {
      failures: generateOutcome.failures,
      warnings: [],
      checked: coverSteps([generating], "project"),
    };
  }

  const [stepOutcome, commandOutcome] = await Promise.all([
    runSteps(checking, noChanges, { group: "checks", concurrent: true }),
    runSteps(commands, noChanges, { group: "commands", concurrent: false }),
  ]);

  groups.push(stepOutcome.timing, commandOutcome.timing);

  return {
    failures: [...stepOutcome.failures, ...commandOutcome.failures],
    warnings: [],
    checked: coverSteps([generating, checking, commands], "project"),
  };
}
