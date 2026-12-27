import { rmSync } from "node:fs";

import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { listChangedFiles, listRemovedFiles } from "#tools/git";

test("lists every present file before the first commit", async () => {
  const project = createTemporaryProject({
    "staged.txt": "staged\n",
    "deleted.txt": "deleted\n",
    "untracked.txt": "untracked\n",
  });

  runGit(project.root, "init", "--quiet");
  runGit(project.root, "add", "staged.txt", "deleted.txt");

  rmSync(project.resolve("deleted.txt"));

  expect(await listChangedFiles(project.root, "worktree", undefined)).toEqual([
    "staged.txt",
    "untracked.txt",
  ]);

  expect(await listRemovedFiles(project.root, "worktree", undefined)).toEqual(
    [],
  );

  expect(await listChangedFiles(project.root, "staged", undefined)).toEqual([
    "deleted.txt",
    "staged.txt",
  ]);
});
