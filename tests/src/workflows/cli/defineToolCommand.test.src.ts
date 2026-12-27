import { afterEach, describe, expect, test, vi } from "vitest";

import { program } from "@auaust/extendo";
import { runProgram } from "@auaust/extendo/engine";
import { scenarioOutput } from "@auaust/extendo/scenarios";
import { join } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { toNumber } from "@auaust/toolkit/number";
import { defined } from "@auaust/toolkit/object";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";
import { defineToolCommand } from "#workflows/cli";

function defineFakeCommand(
  action: (args: string[]) => readonly string[],
  message?: string,
) {
  return defineToolCommand({
    name: "fake",
    // @ts-expect-error
    packageName: "fake-tool",
    binary: "fake",
    ...defined({ message }),
    action() {
      return toPromise(action);
    },
  });
}

const commands = {
  fake: defineFakeCommand((args) => {
    return ["--root", process.cwd(), ...args];
  }),
  fakeOnly: defineFakeCommand(() => ["--only"]),
  fakeChecked: defineFakeCommand((args) => args, "Checking fakes..."),
};

const recordingBinary = join(
  [
    'import { writeFileSync } from "node:fs";',
    'writeFileSync(new URL("./args.json", import.meta.url), JSON.stringify(process.argv.slice(2)));',
    'process.exitCode = process.argv.includes("--pass") ? 0 : 3;',
    "",
  ],
  "\n",
);

const fakeTool = {
  "node_modules/fake-tool/package.json": JSON.stringify({
    name: "fake-tool",
    bin: {
      fake: "./bin.mjs",
    },
  }),
  "node_modules/fake-tool/bin.mjs": recordingBinary,
};

const hangingTool = {
  "node_modules/fake-tool/package.json": fakeTool[
    "node_modules/fake-tool/package.json"
  ],
  "node_modules/fake-tool/bin.mjs": join(
    [
      'import { writeFileSync } from "node:fs";',
      'writeFileSync(new URL("./pid", import.meta.url), String(process.pid));',
      "setInterval(() => {}, 1000);",
      "",
    ],
    "\n",
  ),
};

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);

    return true;
  } catch {
    return false;
  }
}

function readRecordedArgs(project: ReturnType<typeof createProject>): unknown {
  return JSON.parse(project.read("node_modules/fake-tool/args.json"));
}

function createProject(files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
    }),
    "engrenage.config.ts": "export default {};\n",
    ...files,
  });

  mockCwd(project.root);

  return project;
}

afterEach(() => {
  vi.restoreAllMocks();

  process.exitCode = undefined;
});

describe("defineToolCommand", () => {
  test("runs the project binary with the raw arguments its action resolves", async () => {
    const project = createProject(fakeTool);

    await runDefinition(commands.fake, "--watch", "--", "src");

    expect(readRecordedArgs(project)).toEqual([
      "--root",
      project.root,
      "--watch",
      "--",
      "src",
    ]);

    expect(process.exitCode).toBe(3);
  });

  test("runs the project binary with the returned arguments only", async () => {
    const project = createProject(fakeTool);

    await runDefinition(commands.fakeOnly, "--watch");

    expect(readRecordedArgs(project)).toEqual(["--only"]);
  });

  test("announces the command and reports success at info only when the binary passes", async () => {
    createProject(fakeTool);

    const passing = await runDefinition(commands.fakeChecked, "--pass");

    expect(passing.messages).toEqual([
      {
        level: "info",
        text: "Checking fakes...",
        data: undefined,
      },
      {
        level: "info",
        text: "All good!",
        data: undefined,
      },
    ]);

    const failing = await runDefinition(commands.fakeChecked);

    expect(failing.messages).toEqual([
      {
        level: "info",
        text: "Checking fakes...",
        data: undefined,
      },
    ]);

    expect(process.exitCode).toBe(3);
  });

  test("names the package to install when the project lacks it", async () => {
    createProject();

    await expect(runDefinition(commands.fake)).rejects.toThrow(
      "Install fake-tool in",
    );
  });

  test("kills the binary when the run aborts, exiting 130", async () => {
    const project = createProject(hangingTool);

    const controller = new AbortController();

    const running = runProgram(program({ root: commands.fake }), {
      output: scenarioOutput(),
      argv: ["node", "fake"],
      signal: controller.signal,
    });

    await vi.waitFor(() => project.read("node_modules/fake-tool/pid"));

    const pid = toNumber(project.read("node_modules/fake-tool/pid"));

    controller.abort();

    await running;

    expect(isRunning(pid)).toBe(false);
    expect(process.exitCode).toBe(130);
  });
});
