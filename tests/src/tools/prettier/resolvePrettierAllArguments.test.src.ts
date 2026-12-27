import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { describe, expect, test } from "vitest";

import { filter, some } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { resolvePrettierAllArguments } from "#tools/prettier";

const files = {
  "engrenage.config.ts": 'export default { workspaces: { globs: { "packages/*": { name: "@scope/{dir}" } } } };\n',
  "package.json": JSON.stringify({
    type: "module",
    devDependencies: { prettier: "*" },
  }),
  "tsconfig.json": "{}",
  "src/index.ts": "",
  "lefthook.yml": "",
  "packages/a/.workspace.json": "{}",
  "packages/a/package.json": "{}",
  "README.md": "",
  "notes/todo.md": "",
};

async function resolvePaths(root: string): Promise<readonly string[]> {
  const args = await resolvePrettierAllArguments(await loadConfig(root), []);

  return filter(args, (arg) => !startsWith(arg, "--"));
}

describe("resolvePrettierAllArguments", () => {
  test("covers the environments, the workspaces and the files engrenage owns, never undeclared ones", async () => {
    const project = createTemporaryProject(files);

    const paths = await resolvePaths(project.root);

    expect(paths).toEqual(
      expect.arrayContaining([
        project.resolve("src"),
        project.resolve("lefthook.yml"),
        project.resolve("packages/a"),
      ]),
    );

    expect(paths).not.toContain(project.resolve("README.md"));

    expect(paths).not.toContain(project.resolve("notes"));

    expect(paths).not.toContain(project.resolve("notes/todo.md"));
  });

  test("leaves out the GitHub workflows of a project in a repository subdirectory", async () => {
    const repository = createTemporaryProject({
      ".github/workflows/ci.yml": "",
      ".github/workflows/publish.yml": "",
    });

    execFileSync("git", ["init", "--quiet"], {
      cwd: repository.root,
      stdio: "pipe",
    });

    for (const [path, content] of entries(files)) {
      repository.write(join("app", path), content);
    }

    repository.write(
      "app/engrenage.config.ts",
      'export default { github: { workflows: "library" } };\n',
    );

    const paths = await resolvePaths(repository.resolve("app"));

    expect(paths).toContain(repository.resolve("app/lefthook.yml"));

    expect(
      some(paths, (path) => startsWith(path, repository.resolve(".github"))),
    ).toBe(false);
  });
});
