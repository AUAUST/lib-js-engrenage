import { expect, test } from "vitest";

import { repeat } from "@auaust/toolkit/string";

import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { hashTrees, listTreeChanges } from "#tools/git";

test("lists the files differing between two trees, and nothing against a tree git lacks", async () => {
  const {
    project,
  } = await createGitRepository({ "a.txt": "a\n", "b.txt": "b\n" }, []);

  const before = await hashTrees(project.root, { mode: "worktree" });

  project.write("b.txt", "changed\n");
  project.write("c.txt", "c\n");

  const after = await hashTrees(project.root, { mode: "worktree" });

  expect(
    await listTreeChanges(project.root, before.worktree, after.worktree),
  ).toEqual(["b.txt", "c.txt"]);

  expect(
    await listTreeChanges(project.root, repeat("1", 40), after.worktree),
  ).toBeUndefined();
});
