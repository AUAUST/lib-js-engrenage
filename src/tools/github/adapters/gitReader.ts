import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

import {
  listIssueCommits,
  locateRepositoryRoot,
  readCommit,
  readOriginUrl,
  runGit,
} from "#tools/git";
import type { GitReader } from "#tools/github/issues/host";
import type { Directory, File } from "#types";

async function isCheckout(root: Directory) {
  return (await locateRepositoryRoot(root)) !== undefined;
}

async function diffContent(root: Directory, file: File, content: string) {
  const directory = await mkdtemp(join(tmpdir(), "engrenage-publish-"));

  const written = join(directory, basename(file));

  try {
    await writeFile(written, content);

    return await runGit(
      root,
      ["diff", "--no-index", "--no-color", file, written],
      { passing: [0, 1] },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

/**
 * Answers planning's Git reads with the project's Git command.
 */
export const gitReader: GitReader = {
  isCheckout,
  readOriginUrl,
  readCommit,
  listIssueCommits,
  diffContent,
};
