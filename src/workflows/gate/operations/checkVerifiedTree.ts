import { iterable, toArray } from "@auaust/toolkit";
import { filter, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { split } from "@auaust/toolkit/string";

import { runGit, type ChangeMode } from "#tools/git";
import type { Directory } from "#types";
import type { GateEntry, TreeIdentity } from "#workflows/gate/types";

/**
 * Fails the run when the tree changed between the identity the checks verified
 * and the current one, naming the files that changed.
 */
export async function checkVerifiedTree(
  root: Directory,
  mode: ChangeMode,
  verified: TreeIdentity,
  current: TreeIdentity,
): Promise<GateEntry | undefined> {
  const changed: (readonly [string, string])[] = [];

  if (verified.committable !== current.committable) {
    changed.push([verified.committable, current.committable]);
  }

  if (mode === "staged" && verified.checked !== current.checked) {
    changed.push([verified.checked, current.checked]);
  }

  if (changed.length === 0) {
    return;
  }

  const outputs = await awaitAll(
    iterable.map(changed, ([before, after]) => {
      return runGit(root, ["diff-tree", "-r", "--name-only", before, after]);
    }),
  );

  const paths = toArray(
    iterable.unique(
      filter(split(join(outputs, "\n"), "\n"), (path) => path !== ""),
    ),
  );

  return {
    step: "verification",
    output: `Files changed while the gate verified them; run it again:\n${join(paths, "\n")}`,
  };
}
