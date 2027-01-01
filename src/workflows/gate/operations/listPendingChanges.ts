import { filter, flatMap, some, toReversed } from "@auaust/toolkit/array";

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

async function listAgentChanges(
  config: LoadedConfig,
  mode: ChangeMode,
  { mode: stamped, identity: passed }: GateStamp,
  identity: TreeIdentity,
): Promise<Files | undefined> {
  const agent: Files[] = [];

  for (const tree of listComparedTrees(mode, stamped)) {
    const changes = await sortTreeChanges(config, passed[tree], identity[tree]);

    if (changes === undefined || changes.others.length > 0) {
      return;
    }

    agent.push(changes.agent);
  }

  return flatMap(agent, (files) => files);
}

/**
 * The part of `changes` left to check in `mode` on the tree `identity` names,
 * maybe none, when only files `listAgentFiles` lists changed since a run passed
 * on the same commit; `undefined` when every change needs checking, as when one
 * of those files was removed.
 *
 * @throws {Error} When git fails.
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
    const changed = await listAgentChanges(config, mode, stamp, identity);

    if (changed === undefined) {
      continue;
    }

    const pending = new Set(changed);

    if (some(removed, (file) => pending.has(file))) {
      return;
    }

    return {
      files: filter(files, (file) => pending.has(file)),
      removed: [],
      warnings: stamp.warnings,
    };
  }
}
