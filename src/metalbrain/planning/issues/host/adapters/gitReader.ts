import { parseRepository } from "#foundation/references";
import { listIssueCommits } from "#metalbrain/planning/issues/host/operations/listIssueCommits.ts";
import { readCommit } from "#metalbrain/planning/issues/host/operations/readCommit.ts";
import { runGit } from "#metalbrain/planning/issues/host/operations/runGit.ts";
import type { GitReader } from "#metalbrain/planning/issues/host/ports";
import type { Directory, File } from "#types";

async function isCheckout(root: Directory) {
  // @debt treats any fatal git error, such as a checkout git distrusts, as no checkout
  const directory = await runGit(root, ["rev-parse", "--git-dir"], {
    passing: [0, 128],
  });

  return directory !== "";
}

async function readOriginUrl(root: Directory) {
  try {
    const url = await runGit(root, ["remote", "get-url", "origin"]);

    return url.trim();
  } catch {
    // @debt treats any git failure as a missing `origin` remote instead of telling a missing remote from a git failure
    return;
  }
}

async function diffContent(root: Directory, file: File, content: string) {
  return runGit(root, ["diff", "--no-index", "--no-color", file, "-"], {
    input: content,
    passing: [0, 1],
  });
}

/**
 * Answers planning's Git reads with the `git` command, the current repository
 * being the one `origin` names.
 */
export const gitReader: GitReader = {
  isCheckout,
  readOriginUrl,
  async readRepository(root) {
    const url = await readOriginUrl(root);

    return url === undefined ? undefined : parseRepository(url);
  },
  readCommit,
  listIssueCommits,
  diffContent,
};
