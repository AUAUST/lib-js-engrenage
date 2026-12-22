import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config";
import { collectChanges, formatChanges } from "#project/sync";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { runGit } from "#tests/helpers/runGit.ts";

const unformatted = '{\n  "list": [\n    "a"\n  ]\n}\n';

const formatted = '{\n  "list": ["a"]\n}\n';

function createProject({
  directory = ".",
  format,
}: {
  directory?: string;
  format?: Readonly<Record<string, unknown>>;
} = {}) {
  const project = createTemporaryProject({
    [`${directory}/package.json`]: JSON.stringify({
      devDependencies: { prettier: "*" },
    }),
  });

  linkPrettier(project.resolve(`${directory}/node_modules/prettier`));

  const config = createProjectConfig({
    root: project.resolve(directory),
    raw: format === undefined ? {} : { format },
    configFile: undefined,
  });

  return {
    project,
    config,
    filesystem: config.context.filesystem,
  };
}

describe("formatChanges", () => {
  test("formats staged content with the only active formatter", async () => {
    const { config, filesystem } = createProject();

    await filesystem.write("data.json", unformatted);

    await formatChanges(config);

    expect(await filesystem.read("data.json")).toBe(formatted);
  });

  test("stages content unformatted when format.formatter is false", async () => {
    const { config, filesystem } = createProject({
      format: { formatter: false },
    });

    await filesystem.write("data.json", unformatted);

    await formatChanges(config);

    expect(await filesystem.read("data.json")).toBe(unformatted);
  });

  test("reports only the files whose formatted content differs from the disk", async () => {
    const { project, config, filesystem } = createProject();

    project.write("current.json", formatted);
    project.write("removed.json", formatted);

    await filesystem.write("current.json", unformatted);

    await filesystem.remove("removed.json");

    expect(await collectChanges(config, { check: false })).toEqual([
      { file: "removed.json", status: "deleted" },
    ]);

    expect(project.read("current.json")).toBe(formatted);
  });

  test("formats the files staged in a repository above the project", async () => {
    const { project, config } = createProject({ directory: "app" });

    runGit(project.root, "init", "--quiet");

    const { filesystem } = await config.resolve("git");

    await filesystem.write("data.json", unformatted);

    await collectChanges(config, { check: false });

    expect(project.read("data.json")).toBe(formatted);
  });
});
