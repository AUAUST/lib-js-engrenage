import { listIgnoredOutputs } from "#project/generators/index.ts";
import {
  hashTrees,
  listChangedFiles,
  listLocalFiles,
  readHead,
  type ChangeMode,
} from "#tools/git/index.ts";
import { listLocalFilePatterns } from "#tools/metalbrain/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { TreeIdentity } from "#workflows/gate/types/TreeIdentity.ts";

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

  const [patterns, changed, include] = await Promise.all([
    listLocalFilePatterns(config),
    listChangedFiles(root, "worktree"),
    listIgnoredOutputs(config),
  ]);

  const local = await listLocalFiles(git, root, patterns, changed);

  const [head = "-", { selected, worktree }] = await Promise.all([
    readHead(root),
    hashTrees(root, {
      mode,
      exclude: local,
      include,
    }),
  ]);

  return {
    head,
    committable: worktree,
    checked: selected,
  };
}
