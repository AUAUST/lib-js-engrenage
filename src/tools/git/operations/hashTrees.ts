import { intersection } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { runGit } from "#tools/git/operations/runGit.ts";
import { withTemporaryIndex } from "#tools/git/operations/withTemporaryIndex.ts";
import { writeIndexTree } from "#tools/git/operations/writeIndexTree.ts";
import type { ChangeMode, TreeHashes } from "#tools/git/types";
import type { Directory, Files } from "#types";

async function hashStaged(
  root: Directory,
  include: Files,
  env: Record<string, string>,
): Promise<string> {
  await stage(root, include, env);

  return writeIndexTree(root, env);
}

async function stage(
  root: Directory,
  paths: Files,
  env: Record<string, string>,
): Promise<void> {
  if (paths.length > 0) {
    await runGit(root, ["add", "-f", "--", ...paths], { env });
  }
}

async function unstage(
  root: Directory,
  paths: Files,
  head: string | undefined,
  env: Record<string, string>,
): Promise<void> {
  const args = head === undefined
    ? ["rm", "--cached", "-q", "--ignore-unmatch", "--", ...paths]
    : ["reset", "-q", head, "--", ...paths];

  await runGit(root, args, { env });
}

/**
 * From one temporary index, the tree hash of the `mode` selection, and that of
 * the worktree with its `exclude.files` as the `exclude.head` commit holds them,
 * both plus the `include` files Git ignores, as they are on disk.
 *
 * @throws {Error} When git fails.
 */
export async function hashTrees(
  root: Directory,
  {
    mode,
    exclude: { files: exclude, head } = { files: [], head: undefined },
    include = [],
  }: {
    mode: ChangeMode;
    exclude?: { files: Files; head: string | undefined };
    include?: Files;
  },
): Promise<TreeHashes> {
  return withTemporaryIndex(root, async (env) => {
    const stagedWithInclude = mode === "staged" && include.length > 0
      ? await hashStaged(root, include, env)
      : undefined;

    const [staged] = await awaitAll([
      mode === "staged" && include.length === 0
        ? writeIndexTree(root)
        : stagedWithInclude,
      runGit(root, ["add", "-A"], { env }),
    ]);

    await stage(root, include, env);

    const worktree = await writeIndexTree(root, env);

    const selected = staged ?? worktree;

    if (exclude.length === 0) {
      return { selected, worktree };
    }

    await unstage(root, exclude, head, env);

    await stage(root, intersection(include, exclude), env);

    return { selected, worktree: await writeIndexTree(root, env) };
  });
}
