import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { readHookOutput } from "#tests/helpers/readHookOutput.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

function runHook(root: string, check: string, payload: object) {
  return runExecutable(
    root,
    ["metalbrain", "hook", "claude", "PostToolUse", check],
    { cwd: root, ...payload },
  );
}

test(
  "the output limit notices a shell output past it",
  () => {
    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/metalbrain.mjs": "export default { outputLimit: 10 };",
    });

    const result = runHook(project.root, "limitOutput", {
      tool_name: "Bash",
      tool_input: { command: "cat big.log" },
      tool_response: { stdout: "x".repeat(20), stderr: "" },
    });

    expect(result.status, result.stderr).toBe(0);

    expect(JSON.parse(result.stdout)).toEqual({
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: expect.stringContaining("past the 10 output limit"),
      },
    });
  },
  binaryTimeout,
);

test(
  "a lint check failing on the config reaches the session as a notice",
  () => {
    const project = createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".config/metalbrain.mjs": "export default { unknown: true };",
      "file.ts": "export const value = 1;\n",
    });

    const result = runHook(project.root, "lintEdit", {
      tool_name: "Edit",
      tool_input: { file_path: project.resolve("file.ts") },
    });

    expect(result.status, result.stderr).toBe(0);

    expect(readHookOutput(result.stdout).systemMessage).toMatch(
      /^metalbrain hook claude PostToolUse lintEdit did not run, so its checks are off: .*Invalid/v,
    );
  },
  binaryTimeout,
);
