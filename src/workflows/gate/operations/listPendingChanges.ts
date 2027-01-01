import {
  filter,
  flatMap,
  includes,
  map,
  partition,
  toReversed,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { unique } from "@auaust/toolkit/iterable";

import { sortTreeChanges } from "#workflows/gate/operations/sortTreeChanges.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges } from "#project/gate";
import type { ChangeMode } from "#tools/git";
import type { Files } from "#types";
import type {
  GateStamp,
  PendingChanges,
  TreeIdentity,
} from "#workflows/gate/types";

function listComparedTrees(
  mode: ChangeMode,
  stamped: ChangeMode,
): readonly (keyof TreeIdentity)[] {
  if (mode === "worktree") {
    return ["checked"];
  }

  return stamped === "worktree" ? ["committable"] : ["committable", "checked"];
}

async function listStatedChanges(
  config: LoadedConfig,
  mode: ChangeMode,
  { mode: passedMode, identity: passed }: GateStamp,
  identity: TreeIdentity,
): Promise<Files | undefined> {
  const stated: Files[] = [];

  for (const tree of listComparedTrees(mode, passedMode)) {
    const changes = await sortTreeChanges(config, passed[tree], identity[tree]);

    if (changes === undefined || changes.others.length > 0) {
      return;
    }

    stated.push(changes.stated);
  }

  return flatMap(stated, (files) => files);
}

async function listAbsentFiles(
  config: LoadedConfig,
  files: Files,
): Promise<Files> {
  const { filesystem } = config.context;

  const present = await awaitAll(map(files, (file) => filesystem.exists(file)));

  return filter(files, (_file, index) => !present[index]);
}

/**
 * The part of `changes` left to check in `mode` on the tree `identity` names,
 * maybe none, when only files stated as read by given steps changed since a run
 * passed on the same commit, those since back to their committed state included;
 * `undefined` when every change needs checking.
 *
 * @throws {Error} When git fails, or a resource names an unknown step.
 */
export async function listPendingChanges(
  config: LoadedConfig,
  mode: ChangeMode,
  stamps: readonly GateStamp[],
  identity: TreeIdentity,
  { files, removed }: GateChanges,
): Promise<PendingChanges | undefined> {
  const comparable = filter(stamps, (stamp) => {
    return (
      stamp.identity.head === identity.head &&
      (mode === "staged" || stamp.mode === "worktree")
    );
  });

  for (const stamp of toReversed(comparable)) {
    const changed = await listStatedChanges(config, mode, stamp, identity);

    if (changed === undefined) {
      continue;
    }

    const [listed, restored] = partition([...unique(changed)], (file) => {
      return includes(files, file) || includes(removed, file);
    });

    const absent = await listAbsentFiles(config, restored);

    return {
      files: [
        ...filter(listed, (file) => includes(files, file)),
        ...(mode === "worktree"
          ? filter(restored, (file) => !includes(absent, file))
          : []),
      ],
      removed: [...filter(listed, (file) => !includes(files, file)), ...absent],
      warnings: stamp.warnings,
    };
  }
}
