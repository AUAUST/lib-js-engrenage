import { describe, expect, test } from "vitest";

import { createFilesystem } from "#foundation/filesystem/operations/createFilesystem.ts";
import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { formatWithPrettier } from "#tools/prettier/adapters/formatWithPrettier.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

function createProject(files: Record<string, string>) {
  const project = createTemporaryProject({
    "package.json": "{}",
    ...files,
  });

  linkPrettier(project.resolve("node_modules/prettier"));

  return project;
}

describe("filesystem.format", () => {
  test("writes a synced tsconfig the way Prettier prints it", async () => {
    const project = createProject({
      "src/index.ts": "",
      "tsconfig.json": "{}",
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({}),
      configFile: undefined,
    });

    await syncTsconfigFiles(config);

    await config.context.filesystem.format((path, content) => {
      return formatWithPrettier(content, {
        path,
        config,
      });
    });

    await config.context.filesystem.flush();

    const content = project.read("src/tsconfig.json");

    expect(content).toContain('"include": ["**/*.ts"');

    expect(content).toBe(
      await (
        await import("prettier")
      ).format(content, {
        filepath: "src/tsconfig.json",
      }),
    );
  });

  test("reports no change for a formatted file whose value is up to date", async () => {
    const project = createProject({});

    const filesystem = createFilesystem(project.root);

    const config = createProjectConfig({
      root: project.root,
      raw: {},
      configFile: undefined,
    });

    project.write("data.json", '{\n  "list": ["a"]\n}\n');

    await filesystem.write("data.json", '{\n  "list": [\n    "a"\n  ]\n}\n');

    await filesystem.format((path, content) => {
      return formatWithPrettier(content, {
        path,
        config,
      });
    });

    expect(filesystem.discard()).toEqual([]);
  });

  test("leaves files without Prettier untouched", async () => {
    const project = createTemporaryProject({});

    const filesystem = createFilesystem(project.root);

    const config = createProjectConfig({
      root: project.root,
      raw: {},
      configFile: undefined,
    });

    await filesystem.write("data.json", '{\n  "list": [\n    "a"\n  ]\n}\n');

    await filesystem.format((path, content) => {
      return formatWithPrettier(content, {
        path,
        config,
      });
    });

    expect(await filesystem.read("data.json")).toBe(
      '{\n  "list": [\n    "a"\n  ]\n}\n',
    );
  });
});
