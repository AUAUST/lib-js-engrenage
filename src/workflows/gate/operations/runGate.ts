import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { findLast, map } from "@auaust/toolkit/array";
import { sum } from "@auaust/toolkit/math";

import { resolveWithin } from "#foundation/filesystem/index.ts";
import { LockTimeoutError } from "#foundation/processes/errors/LockTimeoutError.ts";
import { withProcessLock } from "#foundation/processes/index.ts";
import {
  listChangedFiles,
  listLocalFiles,
  listPartiallyStagedFiles,
  listRemovedFiles,
  runGit,
  type ChangeMode,
} from "#tools/git/index.ts";
import { listLocalFilePatterns } from "#tools/metalbrain/index.ts";
import { gateBookkeepingGroups } from "#workflows/gate/constants.ts";
import { checkProject } from "#workflows/gate/operations/checkProject.ts";
import { checkVerifiedTree } from "#workflows/gate/operations/checkVerifiedTree.ts";
import { listStageSteps } from "#workflows/gate/operations/listStageSteps.ts";
import { measureGateTask } from "#workflows/gate/operations/measureGateTask.ts";
import { readGateStamps } from "#workflows/gate/operations/readGateStamps.ts";
import { readTreeIdentity } from "#workflows/gate/operations/readTreeIdentity.ts";
import { runGenerateStage } from "#workflows/gate/operations/runGenerateStage.ts";
import { runSteps } from "#workflows/gate/operations/runSteps.ts";
import { isReusableStamp } from "#workflows/gate/utils/isReusableStamp.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { GateChanges } from "#project/gate/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { GateStep } from "#workflows/gate/apis/GateStep.ts";
import type { GateEntry } from "#workflows/gate/types/GateEntry.ts";
import type { GateGroupTiming } from "#workflows/gate/types/GateGroupTiming.ts";
import type { GateMode } from "#workflows/gate/types/GateMode.ts";
import type { GateRunOptions } from "#workflows/gate/types/GateRunOptions.ts";
import type { GateRunReport } from "#workflows/gate/types/GateRunReport.ts";
import type { GateStamp } from "#workflows/gate/types/GateStamp.ts";
import type { GateStepTiming } from "#workflows/gate/types/GateStepTiming.ts";

const stampFile = "passed.json";

const stampLimit = 20;

const lockFile = "lock";

const lockTimeout = 5 * 60_000;

const lockLabels = {
  staged: "staged gate",
  worktree: "worktree gate",
  all: "whole-project gate",
} as const satisfies Record<GateMode, string>;

async function listLocalSteps(
  config: LoadedConfig,
  mode: ChangeMode,
): Promise<GateStep[]> {
  if (mode !== "staged") {
    return [];
  }

  const { root } = config.context;

  const git = await config.resolve("git");

  const globs = await listLocalFilePatterns(config);

  const local: GateStep = {
    audience: "everyone",
    name: "local files",
    async run({ files: changed }) {
      const protectedFiles = await listLocalFiles(git, root, globs, changed);

      return {
        ok: protectedFiles.length === 0,
        output: `Local files cannot be committed:\n${protectedFiles.join("\n")}\nUse git restore --staged -- <paths> to unstage them, or git rm --cached -- <paths> to stop tracking them.`,
      };
    },
  };

  return [local];
}

async function warnUnstagedChanges(
  root: Directory,
  mode: ChangeMode,
): Promise<readonly GateEntry[]> {
  if (mode !== "staged") {
    return [];
  }

  const unstaged = await listChangedFiles(root, "worktree");

  if (unstaged.length === 0) {
    return [];
  }

  return [
    {
      step: "staging",
      output: `Unstaged changes, which --worktree checks:\n${unstaged.join("\n")}`,
    },
  ];
}

// @debt ESLint runs only on changed files, so a type change that breaks a dependent's type-aware rule passes until `gate --all`
async function verify(
  config: LoadedConfig,
  mode: ChangeMode,
  audience: GateStep["audience"],
  groups: GateGroupTiming[],
): Promise<Omit<GateRunReport, "timings">> {
  const { root } = config.context;

  const [edited, removed] = await Promise.all([
    listChangedFiles(root, mode),
    listRemovedFiles(root, mode),
  ]);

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
      checked: { scope, reused: false },
    };
  }

  if (mode === "staged") {
    const partial = await listPartiallyStagedFiles(root);

    if (partial.length > 0) {
      return {
        failures: [
          {
            step: "staging",
            output: `Stage the whole file, since the fixes would stage its unstaged hunks:\n${partial.join("\n")}`,
          },
        ],
        warnings: [],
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

  if (stamps.length > 0) {
    const {
      result: initial,
      duration,
    } = await measureGateTask([gateBookkeepingGroups.stamp, "lookup"], () => {
      return readTreeIdentity(config, mode);
    });

    groups.push({
      name: gateBookkeepingGroups.stamp,
      duration,
      steps: [{ name: "lookup", duration }],
    });

    const reusable = findLast(stamps, (candidate) => {
      return isReusableStamp(candidate, mode, initial);
    });

    if (reusable !== undefined) {
      return {
        failures: [],
        warnings: reusable.warnings,
        checked: { scope, reused: true },
      };
    }
  }

  const {
    generate,
    fixes,
    checks,
    commands,
    warnings,
  } = await listStageSteps(config, audience);

  const generateOutcome = await runGenerateStage(root, mode, generate, {
    files: edited,
    removed,
  });

  groups.push(generateOutcome.timing);

  if (generateOutcome.failures.length > 0) {
    return {
      failures: [...local.failures, ...generateOutcome.failures],
      warnings: [...local.warnings, ...generateOutcome.warnings],
      checked: { scope, reused: false },
    };
  }

  const files = generate.length === 0
    ? edited
    : await listChangedFiles(root, mode);

  if (files.length === 0) {
    return {
      ...generateOutcome,
      checked: { scope, reused: false },
    };
  }

  const changes: GateChanges = { files, removed };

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

  const failures = [
    ...local.failures,
    ...generateOutcome.failures,
    ...fixOutcome.failures,
  ];

  if (mode === "staged") {
    await timeTree("staging", () => runGit(root, ["add", "--", ...files]));
  }

  const verified = await timeTree("identity", () => {
    return readTreeIdentity(config, mode);
  });

  const [checkOutcome, commandOutcome, warningOutcome] = await Promise.all([
    runSteps(checks, changes, { group: "checks", concurrent: true }),
    runSteps(commands, changes, { group: "commands", concurrent: false }),
    runSteps(warnings, changes, { group: "warnings", concurrent: true }),
  ]);

  groups.push(
    checkOutcome.timing,
    commandOutcome.timing,
    warningOutcome.timing,
  );

  failures.push(...checkOutcome.failures, ...commandOutcome.failures);

  const duplicates = warningOutcome.failures;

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

  const reported = [...duplicates, ...stepWarnings];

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
