import { filter } from "@auaust/toolkit/array";

import { listUnstagedFiles, runGit, type ChangeMode } from "#tools/git";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import type { GateChanges } from "#project/gate";
import type { Directory } from "#types";
import type { GateStep } from "#workflows/gate/apis";
import type { StepsOutcome } from "#workflows/gate/types";

const group = "generate";

const noOutcome: StepsOutcome = {
  failures: [],
  warnings: [],
  timing: {
    name: group,
    duration: 0,
    steps: [],
  },
};

/**
 * Runs the `generate` stage's steps one after another and, in `staged` mode,
 * restages the tracked files they changed.
 */
export async function runGenerateStage(
  root: Directory,
  mode: ChangeMode,
  steps: readonly GateStep[],
  changes: GateChanges,
): Promise<StepsOutcome> {
  if (steps.length === 0) {
    return noOutcome;
  }

  const unstaged = mode === "staged" ? await listUnstagedFiles(root) : [];

  const outcome = await runSteps(steps, changes, {
    group,
    concurrent: false,
  });

  if (mode === "staged") {
    const before = new Set(unstaged);

    const unstagedAfter = await listUnstagedFiles(root);

    const regenerated = filter(unstagedAfter, (file) => !before.has(file));

    if (regenerated.length > 0) {
      await runGit(root, ["add", "--", ...regenerated]);
    }
  }

  return outcome;
}
