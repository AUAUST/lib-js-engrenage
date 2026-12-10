import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

const libraryPreset = fileURLToPath(
  new URL("../../../../data/tsconfig/library.json", import.meta.url),
);

async function syncOutDir(build: unknown, files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    "package.json": "{}",
    "src/index.ts": "",
    "tsconfig.json": JSON.stringify({ extends: libraryPreset }),
    ...files,
  });

  const config = await validateConfig(
    createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        build,
        typescript: {
          tsconfig: { extends: false },
        },
      }),
      configFile: undefined,
    }),
  );

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return JSON.parse(project.read("src/tsconfig.json")).compilerOptions;
}

describe("produceTsconfigOutDir", () => {
  test("writes a build.outDir that differs from the inherited one", async () => {
    expect((await syncOutDir({ outDir: "build" })).outDir).toBe("../build");
  });

  test("writes nothing when build.outDir matches the inherited one", async () => {
    const tsconfig = JSON.stringify({
      extends: libraryPreset,
      compilerOptions: { outDir: "./dist" },
    });

    expect(
      await syncOutDir({ outDir: "dist" }, { "tsconfig.json": tsconfig }),
    ).not.toHaveProperty("outDir");
  });

  test("leaves outDir untouched without build.outDir", async () => {
    const tsconfig = JSON.stringify({
      compilerOptions: { outDir: "./out" },
    });

    expect(
      (await syncOutDir({}, { "src/tsconfig.json": tsconfig })).outDir,
    ).toBe("./out");
  });
});
