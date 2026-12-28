import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { join, map } from "@auaust/toolkit/array";
import { sum } from "@auaust/toolkit/math";

import { resolveWithin } from "#foundation/filesystem";
import { withProcessLock } from "#foundation/processes";
import { LockTimeoutError } from "#foundation/processes/errors/LockTimeoutError.ts";
import {
  listChangedFiles,
  listPartiallyStagedFiles,
  readHead,
  runGit,
  type ChangeMode,
} from "#tools/git";
import { gateBookkeepingGroups } from "#workflows/gate/constants";
import { checkProject } from "#workflows/gate/operations/checkProject.ts";
import { checkVerifiedTree } from "#workflows/gate/operations/checkVerifiedTree.ts";
import { findPassedRun } from "#workflows/gate/operations/findPassedRun.ts";
import { listDeliveryChecks } from "#workflows/gate/operations/listDeliveryChecks.ts";
import { listGateChanges } from "#workflows/gate/operations/listGateChanges.ts";
import { listLocalSteps } from "#workflows/gate/operations/listLocalSteps.ts";
import { listStageSteps } from "#workflows/gate/operations/listStageSteps.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import { readGateStamps } from "#workflows/gate/operations/readGateStamps.ts";
import { readTreeIdentity } from "#workflows/gate/operations/readTreeIdentity.ts";
import { runGenerateStage } from "#workflows/gate/operations/runGenerateStage.ts";
import { runPhase } from "#workflows/gate/operations/runPhase.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { mergeWarnings } from "#workflows/gate/utils/mergeWarnings.ts";
import { omitRepeatedFailures } from "#workflows/gate/utils/omitRepeatedFailures.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { Directory } from "#types";
import type { GateStep } from "#workflows/gate/apis";
import type {
  GateEntry,
  GateGroupTiming,
  GateMode,
  GateRunOptions,
  GateRunReport,
  GateStamp,
  GateStepTiming,
  PendingChanges,
} from "#workflows/gate/types";

const stampFile = "passed.json";

const stampLimit = 20;

const lockFile = "lock";

const lockTimeout = 5 * 60_000;

const lockLabels = {
  staged: "staged gate",
  worktree: "worktree gate",
  all: "whole-project gate",
} as const satisfies Record<GateMode, string>;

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

async function verify(
  config: LoadedConfig,
  mode: ChangeMode,
  audience: GateStep["audience"],
  groups: GateGroupTiming[],
): Promise<Omit<GateRunReport, "timings">> {
  const { root } = config.context;

  const { files: edited, removed } = await listGateChanges(root, mode);

  const scope = edited.length + removed.length;

  const localSteps = await listLocalSteps(config, mode);

  const local = await runSteps(
    localSteps,
    { files: edited, removed: [] },
    { group: "local", concurrent: false },
  );

  groups.push(local.timing);

  if (local.failures.length > 0) {
    return {
      ...local,
      binding: true,
      checked: { scope, reused: false },
    };
  }

  if (mode === "staged") {
    const partial = await listPartiallyStagedFiles(root, edited);

    if (partial.length > 0) {
      return {
        failures: [
          {
            step: "staging",
            output: `Stage the whole file, since the fixes would stage its unstaged hunks:\n${join(partial, "\n")}`,
          },
        ],
        warnings: [],
        binding: true,
        checked: {
          scope,
          reused: false,
        },
      };
    }
  }

  if (scope === 0) {
    return {
      failures: [],
      warnings: await warnUnstagedChanges(root, mode),
      checked: { scope, reused: false },
    };
  }

  const agents = audience === "agents";

  const resources = await config.resolve("resources");

  const stamp = resolveWithin(resources.path("cache.gate"), stampFile);

  const stamps = agents ? await readGateStamps(stamp) : [];

  let pending: PendingChanges | undefined;

  if (stamps.length > 0) {
    const {
      result: passed,
      duration,
    } = await measureGateTask([gateBookkeepingGroups.stamp, "lookup"], () => {
      return findPassedRun(config, mode, stamps, { files: edited, removed });
    });

    groups.push({
      name: gateBookkeepingGroups.stamp,
      duration,
      steps: [{ name: "lookup", duration }],
    });

    if (passed.reusable !== undefined) {
      return {
        failures: [],
        warnings: passed.reusable.warnings,
        checked: { scope, reused: true },
      };
    }

    pending = passed.pending;
  }

  const {
    generate,
    fixes,
    checks,
    commands,
    warnings,
  } = await listStageSteps(config, audience);

  const generateOutcome = await runGenerateStage(root, mode, generate, {
    files: pending?.files ?? edited,
    removed: pending?.removed ?? removed,
  });

  groups.push(generateOutcome.timing);

  if (generateOutcome.failures.length > 0) {
    return {
      failures: [...local.failures, ...generateOutcome.failures],
      warnings: [...local.warnings, ...generateOutcome.warnings],
      checked: { scope, reused: false },
    };
  }

  let files = pending?.files ?? edited;

  if (generate.length > 0) {
    const current = await listGateChanges(root, mode);

    if (pending !== undefined) {
      ({ pending } = await findPassedRun(config, mode, stamps, current));
    }

    files = pending?.files ?? current.files;
  }

  if (files.length === 0) {
    return {
      ...generateOutcome,
      checked: { scope, reused: false },
    };
  }

  const changes: GateChanges = {
    files,
    removed: pending?.removed ?? removed,
  };

  const fixOutcome = await runSteps(fixes, changes, {
    group: "fixes",
    concurrent: false,
  });

  groups.push(fixOutcome.timing);

  const tree: GateStepTiming[] = [];

  async function timeTree<Result>(
    name: string,
    task: () => Promise<Result>,
  ): Promise<Result> {
    const {
      result,
      duration,
    } = await measureGateTask([gateBookkeepingGroups.tree, name], task);

    tree.push({ name, duration });

    return result;
  }

  if (mode === "staged") {
    await timeTree("staging", () => runGit(root, ["add", "--", ...files]));
  }

  const verified = await timeTree("identity", () => {
    return readTreeIdentity(config, mode);
  });

  const delivery = pending === undefined
    ? await listDeliveryChecks(config, mode, audience)
    : [];

  const {
    reports: [checkOutcome, commandOutcome, warningOutcome],
    timings,
  } = await runPhase(
    [
      {
        group: "checks",
        steps: [...checks, ...delivery],
        concurrent: true,
      },
      {
        group: "commands",
        steps: commands,
        concurrent: false,
      },
      {
        group: "warnings",
        steps: warnings,
        concurrent: true,
      },
    ],
    changes,
  );

  groups.push(...timings);

  const failures = [
    ...local.failures,
    ...generateOutcome.failures,
    ...omitRepeatedFailures(fixOutcome.failures, checkOutcome.failures),
    ...checkOutcome.failures,
    ...commandOutcome.failures,
  ];

  const stepWarnings = [
    ...local.warnings,
    ...generateOutcome.warnings,
    ...fixOutcome.warnings,
    ...checkOutcome.warnings,
    ...commandOutcome.warnings,
    ...warningOutcome.warnings,
  ];

  const changed = await timeTree("verification", async () => {
    const current = await readTreeIdentity(config, mode);

    return checkVerifiedTree(root, mode, verified, current);
  });

  if (changed !== undefined) {
    failures.push(changed);
  }

  const reported = mergeWarnings(pending?.warnings ?? [], [
    ...warningOutcome.failures,
    ...stepWarnings,
  ]);

  if (agents && failures.length === 0) {
    await timeTree("stamp", async () => {
      await mkdir(dirname(stamp), { recursive: true });

      const stamped: GateStamp[] = [
        ...stamps,
        {
          mode,
          identity: verified,
          warnings: reported,
        },
      ];

      await writeFile(
        stamp,
        `${JSON.stringify(stamped.slice(-stampLimit), undefined, 2)}\n`,
      );
    });
  }

  groups.push({
    name: gateBookkeepingGroups.tree,
    duration: sum(...map(tree, ({ duration }) => duration)),
    steps: tree,
  });

  return {
    failures,
    warnings: reported,
    checked: { scope, reused: false },
  };
}

export async function runGate(
  config: LoadedConfig,
  { mode, audience = "agents", skip = [] }: GateRunOptions,
): Promise<GateRunReport> {
  if (skip.length > 0 && mode !== "all") {
    throw new Error("Only the whole-project gate leaves out steps");
  }

  const resources = await config.resolve("resources");

  const lock = resolveWithin(resources.path("cache.gate"), lockFile);

  const label = lockLabels[mode];

  try {
    // @debt a gate killed by a signal releases the lock while the tools it spawned may still write files
    return await withProcessLock(
      lock,
      {
        label,
        timeout: lockTimeout,
        onWait(holder) {
          config.context.reporter.log(
            `Waiting for the ${holder.label} of process ${holder.pid}, started ${holder.started}…`,
          );
        },
      },
      async () => {
        const groups: GateGroupTiming[] = [];

        const { result, duration } = await measureGateTask([], () => {
          return mode === "all"
            ? checkProject(config, groups, skip)
            : verify(config, mode, audience, groups);
        });

        return {
          ...result,
          timings: { groups, duration },
        };
      },
    );
  } catch (error) {
    if (!(error instanceof LockTimeoutError)) {
      throw error;
    }

    return {
      failures: [
        {
          step: "lock",
          output: `${error.message}; rerun once it finishes, or delete the file if no gate is running.`,
        },
      ],
      warnings: [],
      binding: true,
      checked: {
        scope: 0,
        reused: false,
      },
      timings: {
        groups: [],
        duration: 0,
      },
    };
  }
}
