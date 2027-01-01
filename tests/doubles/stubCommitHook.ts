import { onTestFinished, vi } from "vitest";

import { trim } from "@auaust/toolkit/string";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { runGit } from "#tests/helpers/runGit.ts";

/**
 * Puts the process where git runs the hooks of `git commit <path>` in the worktree
 * at `root`, with the variables it gives them.
 */
export function stubCommitHook(root: string) {
  const directory = trim(runGit(root, "rev-parse", "--absolute-git-dir"));

  const index = `${directory}/next-index.lock`;

  mockCwd(root);

  vi.stubEnv("GIT_DIR", directory);
  vi.stubEnv("GIT_INDEX_FILE", index);

  onTestFinished(() => {
    vi.unstubAllEnvs();
  });

  return { index };
}
