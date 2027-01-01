import { join } from "@auaust/toolkit/array";

import { resolveWithin } from "#foundation/filesystem";
import {
  listChangedFiles,
  listPartiallyStagedFiles,
  readHead,
  type ChangeMode,
} from "#tools/git";
import { gateBookkeepingGroups } from "#workflows/gate/constants";
import { findPassedRun } from "#workflows/gate/operations/findPassedRun.ts";
import { listGateChanges } from "#workflows/gate/operations/listGateChanges.ts";
import { listLocalSteps } from "#workflows/gate/operations/listLocalSteps.ts";
import { listRewritableFiles } from "#workflows/gate/operations/listRewritableFiles.ts";
import { listStageSteps } from "#workflows/gate/operations/listStageSteps.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import { readGateStamps } from "#workflows/gate/operations/readGateStamps.ts";
import { runGenerateStage } from "#workflows/gate/operations/runGenerateStage.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { selectSteps } from "#workflows/gate/operations/selectSteps.ts";
import { verifyChanges } from "#workflows/gate/operations/verifyChanges.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { Directory } from "#types";
import type { GateStep } from "#workflows/gate/apis";
import type {
  GateEntry,
  GateGroupTiming,
  GateRunReport,
  GateStamp,
} from "#workflows/gate/types";

const stampFileName = "passed.json";

async function warnUnstagedChanges(
  root: Directory,
  mode: ChangeMode,
): Promise<readonly GateEntry[]> {
  if (mode !== "staged") {
    return [];
  }

  const unstaged = await listChangedFiles(
    root,
    "worktree",
    await readHead(root),
  );

  if (unstaged.length === 0) {
    return [];
  }

  return [
    {
      step: "staging",
      output: `Unstaged changes, which --worktree checks:\n${join(unstaged, "\n")}`,
    },
  ];
}

// @debt a file no fix reads, changed since it was staged, is checked as the worktree holds it, so the commit may hold a staged version nothing checked
async function refusePartialStaging(
  config: LoadedConfig,
  mode: ChangeMode,
  edited: GateChanges["files"],
): Promise<readonly GateEntry[]> {
  const partial = mode === "staged"
    ? await listRewritableFiles(
        config,
        await listPartiallyStagedFiles(config.context.root, edited),
      )
    : [];

  if (partial.length === 0) {
    return [];
  }

  return [
    {
      step: "staging",
      output: `Stage the whole file, since the fixes would stage its unstaged hunks:\n${join(partial, "\n")}`,
    },
  ];
}

async function lookUpPassedRun(
  config: LoadedConfig,
  mode: ChangeMode,
  stamps: readonly GateStamp[],
  changes: GateChanges,
  groups: GateGroupTiming[],
): ReturnType<typeof findPassedRun> {
  if (stamps.length === 0) {
    return {};
  }

  const name = "lookup";

  const {
    result,
    duration,
  } = await measureGateTask([gateBookkeepingGroups.stamp, name], () => {
    return findPassedRun(config, mode, stamps, changes);
  });

  groups.push({
    name: gateBookkeepingGroups.stamp,
    duration,
    steps: [{ name, duration }],
  });

  return result;
}

/**
 * Checks the changes `mode` selects: the local files first, then, unless an
 * earlier run passed on the same tree, the generators and every other stage on
 * what no earlier run checked. Records each group's timing into `groups`.
 */
export async function checkChanges(
  config: LoadedConfig,
  mode: ChangeMode,
  audience: GateStep["audience"],
  groups: GateGroupTiming[],
): Promise<Omit<GateRunReport, "timings">> {
  const { root } = config.context;

  const { files: edited, removed } = await listGateChanges(root, mode);

  const scope = edited.length + removed.length;

  const checked = { scope, reused: false };

  const local = await runSteps(
    await listLocalSteps(config, mode),
    { files: edited, removed: [] },
    { group: "local", concurrent: false },
  );

  groups.push(local.timing);

  if (local.failures.length > 0) {
    return {
      ...local,
      binding: true,
      checked,
    };
  }

  const refused = await refusePartialStaging(config, mode, edited);

  if (refused.length > 0) {
    return {
      failures: refused,
      warnings: [],
      binding: true,
      checked,
    };
  }

  if (scope === 0) {
    return {
      failures: [],
      warnings: await warnUnstagedChanges(root, mode),
      checked,
    };
  }

  const resources = await config.resolve("resources");

  const stampFile = resolveWithin(resources.path("cache.gate"), stampFileName);

  const stamps = audience === "agents" ? await readGateStamps(stampFile) : [];

  const passed = await lookUpPassedRun(
    config,
    mode,
    stamps,
    { files: edited, removed },
    groups,
  );

  if (passed.reusable !== undefined) {
    return {
      failures: [],
      warnings: passed.reusable.warnings,
      checked: { scope, reused: true },
    };
  }

  let { pending } = passed;

  let changes: GateChanges = pending ?? { files: edited, removed };

  const steps = await listStageSteps(config, audience);

  const {
    generate,
  } = await selectSteps(config, { generate: steps.generate }, changes);

  const generated = await runGenerateStage(config, mode, generate, changes);

  groups.push(generated.timing);

  const earlier = [...local.warnings, ...generated.warnings];

  if (generated.failures.length > 0) {
    return {
      failures: generated.failures,
      warnings: earlier,
      checked,
    };
  }

  if (generate.length > 0) {
    const current = await listGateChanges(root, mode);

    if (pending !== undefined) {
      ({ pending } = await findPassedRun(config, mode, stamps, current));
    }

    changes = pending ?? current;
  }

  if (changes.files.length + changes.removed.length === 0) {
    return { ...generated, checked };
  }

  const report = await verifyChanges(
    config,
    {
      mode,
      audience,
      steps,
      changes,
      pending,
      earlier,
      stampFile,
      stamps,
    },
    groups,
  );

  return { ...report, checked };
}
