import { afterEach, describe, expect, test, vi } from "vitest";

import {
  command,
  getRunContext,
  program,
  type ProgramDeclaration,
} from "@auaust/extendo";
import { runProgram } from "@auaust/extendo/engine";
import { defaultExtensions } from "@auaust/extendo/extensions";
import {
  checkAgentFiles,
  checkProjectAgents,
} from "@auaust/metalbrain/commands";
import { join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { includes } from "@auaust/toolkit/string";

import { loadConfig, type LoadedConfig } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { useFailingProgram } from "#tests/helpers/useFailingProgram.ts";
import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { resolveRunDebug } from "#tools/extendo";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";

import engrenage from "#bin/engrenage";

const succeeding = command({
  name: "succeeding",
  description: "Do nothing.",
  action() {},
});

const loaded: LoadedConfig[] = [];

const loading = command({
  name: "loading",
  description: "Load the config of the run.",
  async action() {
    const { reporter } = getRunContext();

    reporter.info("before the config");

    const { loadRunConfig } = await import("#tools/extendo");

    loaded.push(await loadRunConfig());

    reporter.info("after the config");
  },
});

const { getReporter, createProgram, printed } = useFailingProgram();

function createLoadingProgram() {
  return program({
    root: command({
      name: "program",
      description: "Hold the loading command.",
      subcommands: [loading],
    }),
  });
}

function createSyncProgram() {
  return program({
    root: engrenage,
  });
}

function run(declared: ProgramDeclaration, ...args: string[]) {
  return runProgram(declared, {
    output: getReporter().output,
    extensions: defaultExtensions,
    argv: ["node", "program", ...args],
    resolveDebug: resolveRunDebug,
  });
}

async function loadFreshRun() {
  vi.resetModules();

  vi.doMock("#project/config", () => {
    throw new Error("config modules loaded");
  });

  const [
    { runProgram: runFresh },
    { resolveRunDebug: resolveFresh },
  ] = await awaitAll([
    import("@auaust/extendo/engine"),
    import("#tools/extendo"),
  ]);

  return (declared: ProgramDeclaration, ...args: string[]) => {
    return runFresh(declared, {
      output: getReporter().output,
      extensions: defaultExtensions,
      argv: ["node", "program", ...args],
      resolveDebug: resolveFresh,
    });
  };
}

afterEach(() => {
  vi.doUnmock("#project/config");

  loaded.length = 0;
});

describe(
  "sync --check",
  { timeout: measuredTimeout({ secondsAlone: 2.7 }) },
  () => {
    test("prints no agent finding and reports each at info", async () => {
      const project = hostMetalbrain(
        createTemporaryProject({
          "package.json": "{}",
          "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
          "AGENTS.md": "",
          "CLAUDE.md": "",
          ".claude/settings.json": "{}",
        }),
      );

      mockCwd(project.root);

      const stderr = vi
        .spyOn(process.stderr, "write")
        .mockImplementation(() => true);

      vi.spyOn(process.stdout, "write").mockImplementation(() => true);

      await withClaudeVersion(() => run(createSyncProgram(), "sync"));

      stderr.mockClear();

      await withClaudeVersion(() => {
        return run(createSyncProgram(), "sync", "--check");
      });

      expect(join(map(stderr.mock.calls, String), "")).not.toContain(
        "claude · ",
      );

      const reporter = createTestReporter();

      const config = await loadConfig(project.root, { reporter });

      const source = await loadProjectSource(config);

      const findings = await withClaudeVersion(async () => {
        await checkAgentFiles(source, { checks: [], reports: ["integration"] });

        return checkProjectAgents(source);
      });

      expect(findings).not.toEqual([]);

      expect(reporter.messages).toEqual(
        map(findings, ({ agent, status, message }) => {
          return {
            level: "info",
            text: `${agent} · ${status} · ${message}`,
            data: undefined,
          };
        }),
      );
    });
  },
);

describe("resolveRunDebug", () => {
  test("prints the stack with debug in the config", async () => {
    mockCwd(
      createTemporaryProject({
        "package.json": "{}",
        "engrenage.config.ts": "export default { debug: true };",
      }).root,
    );

    await run(createProgram(), "failing");

    expect(printed()).toContain("    at ");
  });

  test("prints the validation summary of an invalid config without a stack", async () => {
    mockCwd(
      createTemporaryProject({
        "package.json": "{}",
        "engrenage.config.ts": "export default { unknown: true };",
      }).root,
    );

    await run(createSyncProgram(), "sync");

    expect(printed()).toContain("Invalid");
    expect(printed()).not.toContain("    at ");
    expect(process.exitCode).toBe(1);
  });

  test("runs a succeeding command without loading the config modules", async () => {
    const runFresh = await loadFreshRun();

    await runFresh(
      program({
        root: command({
          name: "program",
          description: "Hold the succeeding command.",
          subcommands: [succeeding],
        }),
      }),
      "succeeding",
    );

    expect(getReporter().messages).toEqual([]);
    expect(process.exitCode).toBeUndefined();
  });

  test("prints the stack with the environment variable without loading the config", async () => {
    vi.stubEnv("PROGRAM_DEBUG", "1");

    const runFresh = await loadFreshRun();

    await runFresh(createProgram(), "failing");

    expect(printed()).toContain("    at ");
  });
});

describe("loadRunConfig", () => {
  test.each([
    ["{ debug: true }", true],
    ["{}", false],
  ])(
    "with the config %s, prints info reports from the first load only when debug is on",
    async (config, shown) => {
      mockCwd(
        createTemporaryProject({
          "package.json": "{}",
          "engrenage.config.ts": `export default ${config};`,
        }).root,
      );

      await run(createLoadingProgram(), "loading");

      expect(printed()).not.toContain("before the config");
      expect(includes(printed(), "after the config")).toBe(shown);
    },
  );

  test("resolves one config for every invocation of a chain", async () => {
    mockCwd(
      createTemporaryProject({
        "package.json": "{}",
        "engrenage.config.ts": "export default {};",
      }).root,
    );

    await run(createLoadingProgram(), "loading", "--next", "loading");

    const [first, second] = loaded;

    expect(loaded).toHaveLength(2);
    expect(second).toBe(first);
  });
});
