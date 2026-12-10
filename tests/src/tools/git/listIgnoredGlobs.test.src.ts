import { execFileSync } from "node:child_process";

import { describe, expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { listIgnoredGlobs } from "#tools/git/operations/listIgnoredGlobs.ts";

function createRepository() {
  const project = createTemporaryProject({
    ".gitignore": "dist/\n*.log\nnode_modules\n",
    "src/index.ts": "export {};\n",
    "dist/index.js": "export {};\n",
    "src/new/node_modules/a.js": "\n",
    "debug.log": "\n",
    "src/[id].log": "\n",
    "worktrees/copy/a.test.ts": "\n",
  });

  execFileSync("git", ["init", "--quiet"], {
    cwd: project.root,
    stdio: "pipe",
  });

  project.write(".git/info/exclude", "worktrees/\n");

  return project;
}

describe("listIgnoredGlobs", () => {
  test("lists what every Git ignore source ignores, inside untracked directories too, a directory as one glob", async () => {
    const project = createRepository();

    expect(await listIgnoredGlobs(project.root, project.root)).toEqual([
      "debug.log",
      "dist/**",
      "src/[[]id[]].log",
      "src/new/node_modules/**",
      "worktrees/**",
    ]);
  });

  test("lists paths relative to a nested base, escaping their glob syntax", async () => {
    const project = createRepository();

    expect(
      await listIgnoredGlobs(project.root, project.resolve("src")),
    ).toEqual(["[[]id[]].log", "new/node_modules/**"]);
  });

  test("lists nothing outside a repository or for a base Git ignores whole", async () => {
    const project = createRepository();

    expect(
      await listIgnoredGlobs(project.root, project.resolve("worktrees/copy")),
    ).toEqual([]);

    const outside = createTemporaryProject({ "dist/index.js": "\n" });

    expect(await listIgnoredGlobs(outside.root, outside.root)).toEqual([]);
  });
});
