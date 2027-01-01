import { describe, expect, test } from "vitest";

import { stubCommitHook } from "#tests/doubles/stubCommitHook.ts";
import { commitIn } from "#tests/helpers/commitIn.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGit as git } from "#tests/helpers/runGit.ts";
import { runGit } from "#tools/git/operations/runGit.ts";

function createRepository(file: string) {
  const project = createTemporaryProject({ [file]: "" });

  git(project.root, "init", "--quiet");
  git(project.root, "add", "-A");

  commitIn(project.root, `test: ${file}`);

  return project;
}

function createWorktree(file: string) {
  const worktree = createTemporaryProject({}).root;

  git(
    createRepository(file).root,
    "worktree",
    "add",
    "--quiet",
    "--detach",
    worktree,
  );

  return worktree;
}

describe("runGit in the hook of a worktree's commit", () => {
  test("reads another repository's own commits and index", async () => {
    const other = createRepository("other.txt");

    stubCommitHook(createWorktree("committed.txt"));

    expect(await runGit(other.root, ["log", "--format=%s"])).toBe(
      "test: other.txt\n",
    );

    expect(await runGit(other.root, ["status", "--porcelain"])).toBe("");
  });

  test("reads the commit's index from the worktree's subdirectories too", async () => {
    const worktree = createWorktree("sub/committed.txt");

    const { index } = stubCommitHook(worktree);

    await runGit(worktree, ["read-tree", "HEAD"]);

    expect(
      await runGit(`${worktree}/sub`, ["rev-parse", "--git-path", "index"]),
    ).toBe(`${index}\n`);

    expect(await runGit(`${worktree}/sub`, ["ls-files"])).toBe(
      "committed.txt\n",
    );
  });
});
