import { afterEach, describe, expect, test, vi } from "vitest";

import {
  command,
  getRunContext,
  program,
  type ProgramDeclaration,
} from "@auaust/extendo";
import { runProgram } from "@auaust/extendo/engine";
import { defaultExtensions } from "@auaust/extendo/extensions";

import { loadConfig, type LoadedConfig } from "#project/config";
import { workflowTimeout } from "#tests/constants.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { useFailingProgram } from "#tests/helpers/useFailingProgram.ts";
import { loadRunConfig, resolveRunDebug } from "#tools/extendo";
import { reportAgentChecks } from "#tools/metalbrain/operations/reportAgentChecks.ts";

import engrenage from "#bin/engrenage";

vi.mock(
  import("#foundation/processes/operations/spawnProcess.ts"),
  async (importOriginal) => {
    const { spawnProcess } = await importOriginal();

    const {
      resolveClaudeVersion,
    } = await import("#tests/helpers/resolveClaudeVersion.ts");

    return {
      spawnProcess: vi.fn(
        (
          command: string,
          ...rest: Parameters<typeof spawnProcess> extends [
            string,
            ...infer Rest,
          ]
            ? Rest
            : never
        ) => {
          if (command === "claude") {
            return resolveClaudeVersion();
          }

          return spawnProcess(command, ...rest);
        },
      ),
    };
  },
);

const succeeding = command({
  name: "succeeding",
  action: () => Promise.resolve(() => {}),
});

const loaded: LoadedConfig[] = [];

const loading = command({
  name: "loading",
  action: () => {
    return Promise.resolve(async () => {
      const { reporter } = getRunContext();

      reporter.info("before the config");

      loaded.push(await loadRunConfig());

      reporter.info("after the config");
    });
  },
});

const { getReporter, createProgram, printed } = useFailingProgram();

function createLoadingProgram() {
  return program({
    root: command({ name: "program", subcommands: [loading] }),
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
  ] = await Promise.all([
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

describe("sync --check", { timeout: workflowTimeout }, () => {
  test("prints no agent finding and reports each at info", async () => {
    const project = createTemporaryProject({
      "package.json": "{}",
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "",
      "CLAUDE.md": "",
      ".claude/settings.json": "{}",
    });

    mockCwd(project.root);

    const stderr = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);

    vi.spyOn(process.stdout, "write").mockImplementation(() => true);

    await run(createSyncProgram(), "sync");

    stderr.mockClear();

    await run(createSyncProgram(), "sync", "--check");

    expect(stderr.mock.calls.map(String).join("")).not.toContain("claude · ");

    const reporter = createTestReporter();

    const config = await loadConfig(project.root, { reporter });

    const findings = await reportAgentChecks(config);

    expect(findings).not.toEqual([]);

    expect(reporter.messages).toEqual(
      findings.map(({ agent, status, message }) => {
        return {
          level: "info",
          text: `${agent} · ${status} · ${message}`,
          data: undefined,
        };
      }),
    );
  });
});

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
        root: command({ name: "program", subcommands: [succeeding] }),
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
      expect(printed().includes("after the config")).toBe(shown);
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
