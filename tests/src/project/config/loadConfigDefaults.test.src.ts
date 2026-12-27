import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

describe("loadConfig", () => {
  test("falls back to defaults and warns once per root without a config file or package file", async () => {
    const reporter = createTestReporter();

    const first = createTemporaryProject().root;
    const second = createTemporaryProject().root;

    const config = await loadConfig(first, { reporter });

    await loadConfig(second, { reporter });

    loadConfig.refresh(first);

    await loadConfig(first, { reporter });

    expect(map(reporter.messages, ({ text }) => text)).toEqual([
      `No engrenage config found in ${first}, using defaults`,
      `No engrenage config found in ${second}, using defaults`,
    ]);

    expect(config.context.root).toBe(first);

    expect((await config.resolve("files")).generated).toEqual([
      ".config/engrenage/sync.json",
      ".config/engrenage/migrations.json",
      "pnpm-lock.yaml",
    ]);

    expect(await config.resolve("packageJsonPath")).toBeUndefined();

    expect((await config.resolve("packageJson")).optional.name).toBeUndefined();

    expect((await config.resolve("tsconfig")).optional.outDir).toBeUndefined();

    await expect(
      async () => (await config.resolve("tsconfig")).outDir,
    ).rejects.toThrow(`No tsconfig found in ${first}`);

    expect(await config.resolve("preset")).toBe(false);

    expect(await config.resolve("traits")).toEqual({
      published: false,
    });

    expect(
      (await config.resolve("dependencies")).hasDependency("valibot"),
    ).toBe(false);
  });

  test.each([
    {
      dirs: ["config", "config"],
      reason: "lists config more than once",
    },
    {
      dirs: { exclude: "absent" },
      reason: "excludes absent, absent from its defaults",
    },
  ])("finds a tooling list that $reason", async ({ dirs, reason }) => {
    const reporter = createTestReporter();

    const { root } = createTemporaryProject({
      "package.json": "{}",
      "engrenage.config.ts": `export default { tooling: { dirs: ${JSON.stringify(dirs)} } };`,
    });

    const config = await loadConfig(root, { reporter });

    await config.resolve("tooling.options");

    expect(map(config.context.findings(), ({ message }) => message)).toEqual([
      `${config.context.configFile}: tooling.dirs ${reason}`,
    ]);

    expect(reporter.messages).toEqual([]);
  });
});
