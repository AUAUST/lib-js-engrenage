import { describe, expect, test } from "vitest";

import { gitReader } from "#metalbrain/planning";
import { resolveRepository } from "#metalbrain/planning/issues/api/operations/resolveRepository.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const repositories = () => {
  return Promise.resolve(
    new Map([
      ["app", "scope/app"],
      ["lib", "scope/lib-js-lib"],
    ]),
  );
};

describe("repository registry", () => {
  test("resolves a short name and fails on an unknown one, listing the registered names", async () => {
    const { root } = createTemporaryProject();

    await expect(
      resolveRepository(
        {
          git: gitReader,
          root,
          repositoryOption: "`github.repository` in the config",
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
          repositoryOption: "`github.repository` in the config",
          repositories,
        },
        "nope",
      ),
    ).rejects.toThrow("registered: app (scope/app), lib (scope/lib-js-lib)");
  });

  test("fails without --repo or a current repository, naming both sources", async () => {
    const { root } = createTemporaryProject();

    await expect(
      resolveRepository({
        git: gitReader,
        root,
        repositoryOption: "`github.repository` in the config",
        repositories: async () => {
          return new Map();
        },
      }),
    ).rejects.toThrow(
      "set `github.repository` in the config or add an `origin` remote",
    );
  });

  test("resolves a full repository without building the registry", async () => {
    const { root } = createTemporaryProject();

    await expect(
      resolveRepository(
        {
          git: gitReader,
          root,
          repositoryOption: "`github.repository` in the config",
          repositories: () => {
            throw new Error("registry built");
          },
        },
        "o/r",
      ),
    ).resolves.toBe("o/r");
  });
});
