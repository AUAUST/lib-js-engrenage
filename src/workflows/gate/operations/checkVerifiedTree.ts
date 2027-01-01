import { join } from "@auaust/toolkit/array";
import { concat, unique } from "@auaust/toolkit/iterable";

import { listTreeChanges, type ChangeMode } from "#tools/git";
import { sortTreeChanges } from "#workflows/gate/operations/sortTreeChanges.ts";
import type { LoadedConfig } from "#project/config";
import type { GateEntry, TreeIdentity } from "#workflows/gate/types";

/**
 * Fails the run when the tree changed between the identity the checks verified
 * and the current one, naming the files that changed. Files stated as read by
 * given steps only may change, since the next run checks them again, but for
 * their staged content in `staged` mode.
 *
 * @throws {Error} When git fails.
 */
export async function checkVerifiedTree(
  config: LoadedConfig,
  mode: ChangeMode,
  verified: TreeIdentity,
  current: TreeIdentity,
): Promise<GateEntry | undefined> {
  const edited = await sortTreeChanges(
    config,
    verified.committable,
    current.committable,
  );

  const { root } = await config.resolve("git");

  const staged = mode === "staged"
    ? await listTreeChanges(root, verified.checked, current.checked)
    : [];

  if (edited === undefined || staged === undefined) {
    throw new Error("Git lost a tree the gate wrote during this run");
  }

  const paths = [...unique(concat(edited.others, staged))];

  if (paths.length === 0) {
    return;
  }

  return {
    step: "verification",
    output: `Files changed while the gate verified them; run it again:\n${join(paths, "\n")}`,
  };
}
