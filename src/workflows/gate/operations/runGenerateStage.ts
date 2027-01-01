import { filter } from "@auaust/toolkit/array";

import { listUnstagedFiles, runGit, type ChangeMode } from "#tools/git";
import { listRewritableFiles } from "#workflows/gate/operations/listRewritableFiles.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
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
 * restages the tracked files they changed, but those `listRewritableFiles`
 * leaves out.
 */
export async function runGenerateStage(
  config: LoadedConfig,
  mode: ChangeMode,
  steps: readonly GateStep[],
  changes: GateChanges,
): Promise<StepsOutcome> {
  if (steps.length === 0) {
    return noOutcome;
  }

  const { root } = config.context;

  const unstaged = mode === "staged" ? await listUnstagedFiles(root) : [];

  const outcome = await runSteps(steps, changes, {
    group,
    concurrent: false,
  });

  if (mode === "staged") {
    const before = new Set(unstaged);

    const unstagedAfter = await listUnstagedFiles(root);

    const regenerated = await listRewritableFiles(
      config,
      filter(unstagedAfter, (file) => !before.has(file)),
    );

    if (regenerated.length > 0) {
      await runGit(root, ["add", "--", ...regenerated]);
    }
  }

  return outcome;
}
