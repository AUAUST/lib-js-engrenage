import { spawnSync } from "node:child_process";

import { afterEach, expect, test, vi } from "vitest";

import { program } from "@auaust/extendo";
import { runProgram } from "@auaust/extendo/engine";
import { scenarioOutput } from "@auaust/extendo/scenarios";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { bindMetalbrain } from "#tests/helpers/bindMetalbrain.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";
import { readHookOutput } from "#tests/helpers/readHookOutput.ts";
import { writeStdin } from "#tests/helpers/writeStdin.ts";

const metalbrain = bindMetalbrain();

afterEach(() => {
  process.exitCode = undefined;
  vi.restoreAllMocks();
  vi.doUnmock("#metalbrain/claude/checks/operations/guardDispatch.ts");
});

function runGuard(input: string, cwd?: string) {
  return spawnSync(
    process.execPath,
    [
      getExecutable("metalbrain"),
      "hook",
      "claude",
      "PreToolUse",
      "guardToolUse",
    ],
    {
      cwd,
      input,
      encoding: "utf-8",
    },
  );
}

test(
  "an invalid payload opens with a message carried as context too",
  { timeout: binaryTimeout },
  () => {
    for (const input of [
      "{",
      "{}",
      '{"tool_name":"Bash","tool_input":{"command":1}}',
    ]) {
      const result = runGuard(input);

      expect(result.status, result.stderr).toBe(0);

      const output = readHookOutput(result.stdout);

      expect(output.systemMessage).toMatch(
        /^metalbrain hook claude PreToolUse guardToolUse did not run/v,
      );

      expect(output.hookSpecificOutput).toEqual({
        hookEventName: "PreToolUse",
        additionalContext: output.systemMessage,
      });
    }
  },
);

test(
  "an invalid consumer config opens with a message",
  { timeout: binaryTimeout },
  () => {
    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/metalbrain.mjs": "export default { unknown: true };",
    });

    const result = runGuard(
      JSON.stringify({
        cwd: project.root,
        tool_name: "Agent",
        tool_input: { subagent_type: "worker", prompt: "Issue: o/r#1" },
      }),
      project.root,
    );

    expect(result.status, result.stderr).toBe(0);
    expect(readHookOutput(result.stdout).systemMessage).toContain("Invalid");
  },
);

test("a dispatch guard failing to load reaches the fail-open handler", async () => {
  vi.doMock("#metalbrain/claude/checks/operations/guardDispatch.ts", () => {
    throw new Error("guard failed to load");
  });

  writeStdin(
    JSON.stringify({
      cwd: process.cwd(),
      tool_name: "Agent",
      tool_input: { subagent_type: "worker", prompt: "Issue: o/r#1" },
    }),
  );

  let failure: unknown;

  await runProgram(program({ root: metalbrain }), {
    output: scenarioOutput(),
    argv: [
      "node",
      "metalbrain",
      "hook",
      "claude",
      "PreToolUse",
      "guardToolUse",
    ],
    onError(error) {
      failure = error;
    },
  });

  expect(failure).toHaveProperty(["cause", "message"], "guard failed to load");
});
