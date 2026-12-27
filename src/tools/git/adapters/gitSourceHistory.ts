import { listChangedFiles } from "#tools/git/operations/listChangedFiles.ts";
import { locateRepositoryRoot } from "#tools/git/operations/locateRepositoryRoot.ts";
import { readCommit } from "#tools/git/operations/readCommit.ts";
import { readHead } from "#tools/git/operations/readHead.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { SourceHistory } from "#project/build/ports";
import type { Directory } from "#types";

async function readCheckedOut(root: Directory) {
  return (await locateRepositoryRoot(root)) === undefined
    ? undefined
    : readHead(root);
}

async function listUncommitted(root: Directory) {
  return listChangedFiles(root, "worktree", await readHead(root));
}

async function listCommittedChanges(root: Directory, from: string, to: string) {
  const commits = await Promise.all([
    readCommit(root, from),
    readCommit(root, to),
  ]);

  if (commits.includes(undefined)) {
    return;
  }

  const output = await runGit(root, [
    "diff",
    "--name-only",
    "--no-renames",
    "--relative",
    "-z",
    from,
    to,
  ]);

  return output.split("\0").filter((path) => path !== "");
}

/**
 * The source history Git keeps of the working tree at a project's root.
 */
export const gitSourceHistory: SourceHistory = {
  readHead: readCheckedOut,
  listUncommitted,
  listCommittedChanges,
};
