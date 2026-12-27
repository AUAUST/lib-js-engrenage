import { describe, expect, test, vi } from "vitest";

import { lineEntry, renderDenseEntry } from "@auaust/extendo/reports";
import { filter, join, map } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { jsonIndentation } from "#project/format/constants";
import { writePackageJsonValue } from "#project/package/operations/writePackageJsonValue.ts";
import { readSharedPnpmRange } from "#project/package/utils/readSharedPnpmRange.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { syncPackageJson } from "#workflows/sync/setup/syncPackageJson.ts";

vi.mock(import("#project/package/utils/readSharedPnpmRange.ts"), {
  spy: true,
});

const versions = readTestPnpmVersions();

async function sync(
  config: string,
  manifest: object,
  files: Record<string, string> = {},
  reporter = createTestReporter(),
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ type: "module", ...manifest }),
    "engrenage.config.ts": `export default ${config};`,
    "src/index.ts": "",
    ...files,
  });

  const resolved = await loadConfig(project.root, { reporter });

  await syncPackageJson(resolved);

  return {
    resolved,
    manifest: async () => {
      const filesystem = resolved.context.filesystem;

      return JSON.parse((await filesystem.read("package.json")) ?? "");
    },
  };
}

function isPrivateWarning(text: string) {
  return includes(text, "`published` trait");
}

const library = `{
  preset: "library",
  runtime: { node: 24 },
  environments: {
    src: { execution: { globals: "node", syntax: 24 } },
    bin: { execution: { syntax: 26 } },
  },
  build: { outDir: "dist" },
  data: { exports: { "./templates/*.md": "data/templates/*.md" } },
}`;

describe("syncPackageJson", () => {
  test("writes the runtime, engines, bin, self-link and files fields from the config, leaving out the environment tsconfigs of shipped directories", async () => {
    const { manifest } = await sync(
      library,
      {
        name: "pkg",
      },
      {
        "bin/cli.ts": "",
        "data/templates/readme.md": "",
      },
    );

    expect(await manifest()).toMatchObject({
      devEngines: {
        runtime: {
          name: "node",
          version: "24",
          onFail: "error",
        },
      },
      engines: {
        node: ">=26",
      },
      bin: {
        cli: "./bin/cli.ts",
      },
      publishConfig: {
        bin: {
          cli: "./dist/bin/cli.mjs",
        },
      },
      devDependencies: {
        pkg: "link:.",
      },
      files: ["dist", "data", "src", "CHANGELOG.md", "!src/tsconfig.json"],
    });
  });

  test.for([
    ["bin", "cli"],
    ["publishConfig", "bin", "cli"],
    ["devDependencies", "pkg"],
  ] as const)("reports %j drifting until written again", async (location) => {
    const { resolved } = await sync(
      library,
      {
        name: "pkg",
      },
      {
        "bin/cli.ts": "",
      },
    );

    const { filesystem } = resolved.context;

    await filesystem.flush();

    const synced = (await filesystem.read("package.json")) ?? "";

    await filesystem.write(
      "package.json",
      writePackageJsonValue(
        synced,
        "package.json",
        location,
        "./drifted.js",
        jsonIndentation,
      ),
    );

    await filesystem.flush();

    await syncPackageJson(resolved);

    expect(filesystem.changes()).toEqual([
      { file: "package.json", status: "synced" },
    ]);
  });

  test.for([
    ["removes the self-link an earlier sync wrote", "link:.", undefined],
    ["keeps a declared release of the package", "^1.0.0", "^1.0.0"],
    ["adds no declaration of the package", undefined, undefined],
  ] as const)("without `bin.selfLink`, %s", async ([, declared, expected]) => {
    const { manifest } = await sync(
      library.replace("build: {", "bin: { selfLink: false }, build: {"),
      {
        name: "pkg",
        devDependencies: { other: "1.0.0", pkg: declared },
      },
      {
        "bin/cli.ts": "",
      },
    );

    const { bin, publishConfig, devDependencies } = await manifest();

    expect(bin).toEqual({ cli: "./bin/cli.ts" });
    expect(publishConfig.bin).toEqual({ cli: "./dist/bin/cli.mjs" });

    expect(devDependencies).toEqual({
      other: "1.0.0",
      ...(expected !== undefined && { pkg: expected }),
    });
  });

  test("refuses bin commands without a package name", async () => {
    await expect(sync(library, {}, { "bin/cli.ts": "" })).rejects.toThrow(
      "need a package name",
    );
  });

  test("lists the configured data directories in files", async () => {
    const { manifest } = await sync(
      library.replace("data: {", 'data: { dirs: ["assets", "static"],'),
      {},
      { "assets/a.txt": "", "static/a.txt": "" },
    );

    expect((await manifest()).files).toEqual([
      "dist",
      "assets",
      "static",
      "src",
      "CHANGELOG.md",
      "!src/tsconfig.json",
    ]);
  });

  test("lists only the data directories that exist in files", async () => {
    const { manifest } = await sync(library, {});

    expect((await manifest()).files).toEqual([
      "dist",
      "src",
      "CHANGELOG.md",
      "!src/tsconfig.json",
    ]);
  });

  test("stays in sync once the first release creates the changelog", async () => {
    const { resolved } = await sync(library, {});

    const { filesystem } = resolved.context;

    await filesystem.write("CHANGELOG.md", "");

    await filesystem.flush();

    await syncPackageJson(resolved);

    expect(filesystem.changes()).toEqual([]);
  });

  test("keeps the other engines and devEngines keys and leaves bin alone without commands", async () => {
    const { manifest } = await sync(library, {
      bin: {
        other: "./other.js",
      },
      engines: {
        pnpm: ">=11",
        node: ">=1",
      },
      devEngines: {
        packageManager: { name: "pnpm", version: "11" },
      },
    });

    expect(await manifest()).toMatchObject({
      bin: {
        other: "./other.js",
      },
      engines: {
        pnpm: ">=11",
        node: ">=24",
      },
      devEngines: {
        packageManager: {
          name: "pnpm",
          version: "11",
        },
        runtime: {
          name: "node",
          version: "24",
          onFail: "error",
        },
      },
    });
  });

  test("writes the access of a private library to publishConfig", async () => {
    const {
      manifest,
    } = await sync(library.replace("{", '{ visibility: "private",'), {
      publishConfig: { access: "public" },
    });

    expect((await manifest()).publishConfig).toEqual({
      access: "restricted",
    });
  });

  test("only writes devEngines.runtime and private outside the library preset", async () => {
    const reporter = createTestReporter();

    const {
      manifest,
    } = await sync(`{ runtime: { node: 24 } }`, {}, {}, reporter);

    expect(filter(reporter.warnings, isPrivateWarning)).toEqual([]);

    expect(await manifest()).toEqual({
      type: "module",
      private: true,
      devEngines: {
        runtime: {
          name: "node",
          version: "24",
          onFail: "error",
        },
      },
    });
  });

  test("warns once about exports outside the published trait", async () => {
    const reporter = createTestReporter();

    await sync(
      `{ runtime: { node: 24 } }`,
      { exports: "./index.js" },
      {},
      reporter,
    );

    expect(filter(reporter.warnings, isPrivateWarning)).toEqual([
      expect.stringMatching(/^package\.json: exports is set/),
    ]);
  });

  test("reports drift until the file is written", async () => {
    const { resolved } = await sync(library, {});

    expect(resolved.context.filesystem.changes()).toEqual([
      { file: "package.json", status: "synced" },
    ]);

    await resolved.context.filesystem.flush();

    await syncPackageJson(resolved);

    expect(resolved.context.filesystem.changes()).toEqual([]);
  });

  test("syncs an inactive src without a syntax level", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ type: "module" }),
      "engrenage.config.ts": "export default {};",
    });

    const resolved = await loadConfig(project.root);

    expect((await resolved.resolve("src")).active).toBe(false);
    expect(() => syncPackageJson(resolved)).not.toThrow();
  });

  test("syncs an active src without a syntax level, warning and leaving engines out", async () => {
    const reporter = createTestReporter();

    const project = createTemporaryProject({
      "package.json": JSON.stringify({ type: "module" }),
      "engrenage.config.ts": "export default { bin: false };",
      "src/index.ts": "",
    });

    const resolved = await loadConfig(project.root, { reporter });

    const execution = await resolved.resolve("environments.execution");

    expect(execution.src?.runtime).toBeUndefined();

    const warnings = map(
      filter(reporter.messages, ({ level }) => {
        return level === "warn";
      }),
      ({ text, data }) => {
        return join(renderDenseEntry(lineEntry(text, data)), "\n");
      },
    );

    expect(warnings).toEqual([
      expect.stringMatching(
        /environments\.src\.execution\.syntax is not set[^]*set it to \d{4}-\d{2}/,
      ),
    ]);

    await syncPackageJson(resolved);

    await resolved.context.filesystem.flush();

    expect(JSON.parse(project.read("package.json"))).not.toHaveProperty(
      "engines",
    );
  });
});

describe("syncPackageJson pnpm warnings", () => {
  function declare(version: string) {
    return {
      devEngines: {
        packageManager: {
          name: "pnpm",
          version,
          onFail: "download",
        },
      },
    };
  }

  async function warnings(manifest: object) {
    const reporter = createTestReporter();

    const { resolved } = await sync(library, manifest, {}, reporter);

    const messages = map(reporter.messages, ({ text }) => text);

    return {
      resolved,
      reporter,
      messages,
    };
  }

  test("suggests the upgrade command below the range without failing the check", async () => {
    const {
      resolved,
      reporter,
      messages,
    } = await warnings(declare(`^${versions.previousMajor}`));

    expect(reporter.messages[0]).toMatchObject({
      level: "warn",
      data: { source: "package.json" },
    });

    expect(messages).toEqual([
      expect.stringContaining("engrenage pnpm upgrade"),
    ]);

    expect(messages[0]).toContain(`pnpm ^${versions.previousMajor} is below`);

    expect(
      await resolved.context.filesystem.read("package.json"),
    ).not.toContain(`^${versions.floor}`);
  });

  test("suggests updating engrenage for a higher major", async () => {
    const { messages } = await warnings(declare(`^${versions.nextMajor}`));

    expect(messages).toEqual([expect.stringContaining("update engrenage")]);
  });

  test("warns below the floor within the major", async () => {
    const { messages } = await warnings(declare(`^${versions.belowFloor}`));

    expect(messages).toEqual([expect.stringContaining("is below")]);
  });

  test("stays silent for engrenage's floor", async () => {
    const { messages } = await warnings(declare(`^${versions.floor}`));

    expect(messages).toEqual([]);
  });

  test("warns about a legacy field below the range and an only-allow script", async () => {
    const { messages } = await warnings({
      packageManager: `pnpm@${versions.previousMajor}`,
      scripts: { preinstall: "npx only-allow pnpm" },
    });

    expect(messages).toHaveLength(3);
  });

  test("fails on an unparseable project specifier", async () => {
    await expect(warnings(declare("latest"))).rejects.toThrow(
      "pnpm latest cannot be compared",
    );
  });

  test("fails on an unparseable shared specifier", async () => {
    vi.mocked(readSharedPnpmRange).mockReturnValue({
      range: "latest",
      floor: "latest",
    });

    await expect(warnings(declare(`^${versions.floor}`))).rejects.toThrow(
      "engrenage's pnpm latest",
    );
  });
});
