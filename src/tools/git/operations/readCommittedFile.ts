import { locateRepositoryRoot } from "#tools/git/operations/locateRepositoryRoot.ts";
import { readHead } from "#tools/git/operations/readHead.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, File } from "#types";

/**
 * Reads `file`, relative to `root`, as the `HEAD` commit holds it; `undefined`
 * outside a repository, when there is no commit yet or when it holds no such file.
 */
export async function readCommittedFile(
  root: Directory,
  file: File,
): Promise<string | undefined> {
  if ((await locateRepositoryRoot(root)) == null) {
    return;
  }

  const head = await readHead(root);

  if (head === undefined) {
    return;
  }

  const listed = await runGit(root, [
    "ls-tree",
    "--name-only",
    head,
    "--",
    file,
  ]);

  if (listed === "") {
    return;
  }

  return runGit(root, ["show", `${head}:./${file}`]);
}
