import { execFileSync } from "node:child_process";

import { describe, expect, test } from "vitest";

import { trim } from "@auaust/toolkit/string";

import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hashTrees } from "#tools/git/operations/hashTrees.ts";

describe("hashTrees", () => {
  test("hashes the worktree without its excluded files", async () => {
    const { project, git } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\n",
      },
      [],
    );

    const { selected, worktree: tree } = await hashTrees(project.root, {
      mode: "worktree",
    });

    expect(selected).toBe(tree);

    project.write("draft.md", "draft\n");
    project.write("package.json", '{"type":"commonjs"}');

    const exclude = {
      files: ["draft.md", "package.json"],
      head: trim(git("rev-parse", "HEAD")),
    };

    const hashes = await hashTrees(project.root, { mode: "worktree", exclude });

    expect(hashes.worktree).toBe(tree);

    expect(hashes.selected).not.toBe(tree);

    expect(git("status", "--porcelain")).toContain("?? draft.md");
  });

  test("hashes the index as the staged selection, apart from the worktree", async () => {
    const { project, git } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\n",
      },
      [],
    );

    project.write("staged.md", "staged\n");

    git("add", "staged.md");

    const index = trim(git("write-tree"));

    project.write("unstaged.md", "unstaged\n");

    const hashes = await hashTrees(project.root, {
      mode: "staged",
      exclude: {
        files: ["unstaged.md"],
        head: trim(git("rev-parse", "HEAD")),
      },
    });

    expect(hashes).toEqual({ selected: index, worktree: index });

    const staged = await hashTrees(project.root, { mode: "staged" });

    expect(staged.selected).toBe(index);

    expect(staged.worktree).not.toBe(index);

    expect(trim(git("write-tree"))).toBe(index);
  });

  test("hashes the included ignored files in both modes", async () => {
    const { project } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\ngenerated.ts\n",
        "generated.ts": "export {};\n",
      },
      [],
    );

    const include = ["generated.ts"];

    const hashes = await hashTrees(project.root, { mode: "staged", include });

    const { selected } = await hashTrees(project.root, { mode: "staged" });

    expect(hashes.selected).not.toBe(selected);

    project.write("generated.ts", "export const value = 1;\n");

    const changed = await hashTrees(project.root, { mode: "staged", include });

    expect(changed.selected).not.toBe(hashes.selected);

    expect(changed.worktree).not.toBe(hashes.worktree);
  });

  test("keeps an included file in the worktree hash even when excluded", async () => {
    const { project, git } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\ngenerated.ts\n",
        "generated.ts": "export {};\n",
      },
      [],
    );

    const include = ["generated.ts"];

    const { worktree } = await hashTrees(project.root, {
      mode: "worktree",
      include,
    });

    expect(
      await hashTrees(project.root, {
        mode: "worktree",
        exclude: {
          files: include,
          head: trim(git("rev-parse", "HEAD")),
        },
        include,
      }),
    ).toEqual({ selected: worktree, worktree });
  });

  test("excludes files on an unborn branch", async () => {
    const project = createTemporaryProject({ "a.md": "a\n" });

    execFileSync("git", ["init", "--quiet"], {
      cwd: project.root,
      stdio: "pipe",
    });

    const { worktree: tree } = await hashTrees(project.root, {
      mode: "worktree",
    });

    project.write("draft.md", "draft\n");

    const { worktree } = await hashTrees(project.root, {
      mode: "worktree",
      exclude: { files: ["draft.md"], head: undefined },
    });

    expect(worktree).toBe(tree);
  });
});
