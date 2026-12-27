import { filter, findLast } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listLocalFiles, listTreeChanges } from "#tools/git";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { Directory, Globs } from "#types";
import type {
  GateStamp,
  PendingChanges,
  TreeIdentity,
} from "#workflows/gate/types";

async function listAgentFiles(root: Directory): Promise<Globs> {
  if (!(await declaresMetalbrain(root))) {
    return [];
  }

  const [
    { recordFiles },
    { handoffsDirectory, reportsDirectory },
    { issueDraftsDirectory },
  ] = await awaitAll([
    loadMetalbrain(root, "kinds/constants"),
    loadMetalbrain(root, "instructions/constants"),
    loadMetalbrain(root, "planning"),
  ]);

  return [
    ...recordFiles,
    handoffsDirectory,
    issueDraftsDirectory,
    reportsDirectory,
  ];
}

/**
 * The part of `changes` left to check on the worktree `identity` names, when
 * only metalbrain's records and working files, which no code reads, changed
 * since the last worktree run that passed on the same commit; `undefined` when
 * every change needs checking.
 *
 * @throws {Error} When git fails.
 */
export async function listPendingChanges(
  config: LoadedConfig,
  stamps: readonly GateStamp[],
  identity: TreeIdentity,
  { files, removed }: GateChanges,
): Promise<PendingChanges | undefined> {
  const { root } = config.context;

  const passed = findLast(stamps, (stamp) => {
    return stamp.mode === "worktree" && stamp.identity.head === identity.head;
  });

  if (passed === undefined) {
    return;
  }

  const changed = await listTreeChanges(
    root,
    passed.identity.checked,
    identity.checked,
  );

  if (changed === undefined) {
    return;
  }

  const git = await config.resolve("git");

  const written = await listLocalFiles(
    git,
    root,
    await listAgentFiles(root),
    changed,
  );

  const pending = new Set(changed);

  const pendingFiles = filter(files, (file) => pending.has(file));

  if (written.length !== changed.length || pendingFiles.length === 0) {
    return;
  }

  return {
    files: pendingFiles,
    removed: filter(removed, (file) => pending.has(file)),
    warnings: passed.warnings,
  };
}
