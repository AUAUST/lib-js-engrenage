import { symlinkSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { listUnsharedPaths } from "#tools/git/operations/listUnsharedPaths.ts";

function createRepository() {
  const project = createTemporaryProject({
    ".gitignore": "dist/\n*.log\n",
    "app/.gitignore": "generated\n",
    "app/index.ts": "export {};\n",
    "kept.log": "\n",
    "installed/tool/index.js": "\n",
  });

  runGit(project.root, "init", "--quiet");
  runGit(project.root, "add", "--force", ".gitignore", "app", "kept.log");

  project.write(".git/info/exclude", "linked\n");

  symlinkSync(project.resolve("installed"), project.resolve("linked"));

  return project;
}

describe("listUnsharedPaths", () => {
  test("lists the paths any ignore source matches, absent ones included, past a symbolic link too", async () => {
    const project = createRepository();

    const ignored = [
      "app/generated/x.ts",
      "app/../dist/index.js",
      "dist",
      "absent/run.log",
      "linked/tool/index.js",
    ];

    expect(
      await listUnsharedPaths(
        project.root,
        [...ignored, "app/index.ts", "app/absent.ts", "generated", "."],
        [],
      ),
    ).toEqual(ignored);
  });

  test("leaves out a tracked path its patterns match, and a directory holding one", async () => {
    const project = createRepository();

    expect(
      await listUnsharedPaths(
        project.root,
        ["kept.log", "app", "app/", "local/note.md"],
        ["app/", "local/"],
      ),
    ).toEqual(["local/note.md"]);
  });

  test("lists every path outside the root, one naming the root included", async () => {
    const project = createRepository();

    const outside = ["../x", "/etc/hosts", "~/x", "app/../../x", project.root];

    expect(await listUnsharedPaths(project.root, outside, [])).toEqual(outside);
  });

  test("applies the patterns alone outside a repository", async () => {
    const project = createTemporaryProject({ ".gitignore": "dist/\n" });

    expect(
      await listUnsharedPaths(project.root, ["dist/x", "a/b.tmp"], ["*.tmp"]),
    ).toEqual(["a/b.tmp"]);
  });
});
