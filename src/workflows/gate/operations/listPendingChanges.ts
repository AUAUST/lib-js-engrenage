import { findLast } from "@auaust/toolkit/array";

import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants";
import { issueDraftsDirectory } from "#metalbrain/planning";
import { listLocalFiles, listTreeChanges } from "#tools/git";
import { recordFiles } from "#tools/metalbrain/constants";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type {
  GateStamp,
  PendingChanges,
  TreeIdentity,
} from "#workflows/gate/types";

const agentFiles = [
  ...recordFiles,
  handoffsDirectory,
  issueDraftsDirectory,
  reportsDirectory,
];

/**
 * The part of `changes` left to check on the worktree `identity` names, when
 * only agent records and working files, which no code reads, changed since the
 * last worktree run that passed on the same commit; `undefined` when every
 * change needs checking.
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

  const written = await listLocalFiles(git, root, agentFiles, changed);

  const pending = new Set(changed);

  const pendingFiles = files.filter((file) => pending.has(file));

  if (written.length !== changed.length || pendingFiles.length === 0) {
    return;
  }

  return {
    files: pendingFiles,
    removed: removed.filter((file) => pending.has(file)),
    warnings: passed.warnings,
  };
}
