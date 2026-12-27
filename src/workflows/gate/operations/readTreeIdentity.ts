import { awaitAll } from "@auaust/toolkit/async";

import { listIgnoredOutputs } from "#project/generators";
import {
  hashTrees,
  listChangedFiles,
  listLocalFiles,
  readHead,
  type ChangeMode,
} from "#tools/git";
import { listLocalFilePatterns } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";
import type { TreeIdentity } from "#workflows/gate/types";

/**
 * The identity of the tree a gate run in `mode` verifies, holding the generated
 * files Git ignores, since the checks read them too.
 */
export async function readTreeIdentity(
  config: LoadedConfig,
  mode: ChangeMode,
): Promise<TreeIdentity> {
  const { root } = config.context;

  const git = await config.resolve("git");

  const head = await readHead(root);

  const [patterns, changed, include] = await awaitAll([
    listLocalFilePatterns(config),
    listChangedFiles(root, "worktree", head),
    listIgnoredOutputs(config),
  ]);

  const local = await listLocalFiles(git, root, patterns, changed);

  const { selected, worktree } = await hashTrees(root, {
    mode,
    exclude: { files: local, head },
    include,
  });

  return {
    head: head ?? "-",
    committable: worktree,
    checked: selected,
  };
}
