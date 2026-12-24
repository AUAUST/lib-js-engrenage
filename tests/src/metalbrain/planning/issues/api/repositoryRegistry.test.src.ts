import { describe, expect, test } from "vitest";

import { resolveRepository } from "#metalbrain/planning/issues/api/operations/resolveRepository.ts";
import { createProjectConfig } from "#project/config";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { gitReader } from "#tools/github/adapters/gitReader.ts";

function createRegistry(repositories?: Record<string, string | false>) {
  const { root } = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@scope/app",
      repository: "github:scope/app",
      dependencies: { "@scope/lib": "1.0.0", "@other/x": "1.0.0" },
    }),
    "node_modules/@scope/lib/package.json": JSON.stringify({
      name: "@scope/lib",
      repository: "github:scope/lib-js-lib",
    }),
    "node_modules/@other/x/package.json": JSON.stringify({
      name: "@other/x",
      repository: "github:other/x",
    }),
  });

  const config = createProjectConfig({
    root,
    raw: {
      github: { repositories },
    },
    configFile: undefined,
  });

  return { root, config };
}

describe("repository registry", () => {
  test("registers the current package and its installed same-scope dependencies", async () => {
    const { config } = createRegistry();

    const { repositories } = await config.resolve("github");

    expect([...(await repositories())]).toEqual([
      ["app", "scope/app"],
      ["lib", "scope/lib-js-lib"],
    ]);
  });

  test("drops and adds entries from config", async () => {
    const { config } = createRegistry({ lib: false, extra: "o/r" });

    const { repositories } = await config.resolve("github");

    expect([...(await repositories())]).toEqual([
      ["app", "scope/app"],
      ["extra", "o/r"],
    ]);
  });

  test("resolves a short name and fails on an unknown one, listing the registered names", async () => {
    const { root, config } = createRegistry();

    const { repositories } = await config.resolve("github");

    await expect(
      resolveRepository(
        {
          git: gitReader,
          root,
          repositoryOption: "`repository` in package.json",
          repositories,
        },
        "lib",
      ),
    ).resolves.toBe("scope/lib-js-lib");

    await expect(
      resolveRepository(
        {
          git: gitReader,
          root,
          repositoryOption: "`repository` in package.json",
          repositories,
        },
        "nope",
      ),
    ).rejects.toThrow("registered: app (scope/app), lib (scope/lib-js-lib)");
  });

  test("fails without --repo or a current repository, naming both sources", async () => {
    const { root } = createTemporaryProject({
      "package.json": JSON.stringify({ name: "app" }),
    });

    await expect(
      resolveRepository({
        git: gitReader,
        root,
        repositoryOption: "`repository` in package.json",
        repositories: async () => {
          return new Map();
        },
      }),
    ).rejects.toThrow(
      "set `repository` in package.json or add an `origin` remote",
    );
  });

  test("resolves a full repository without building the registry", async () => {
    const { root } = createRegistry();

    await expect(
      resolveRepository(
        {
          git: gitReader,
          root,
          repositoryOption: "`repository` in package.json",
          repositories: () => {
            throw new Error("registry built");
          },
        },
        "o/r",
      ),
    ).resolves.toBe("o/r");
  });
});
