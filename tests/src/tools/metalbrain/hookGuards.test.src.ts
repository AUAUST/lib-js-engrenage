import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { readHookOutput } from "#tests/helpers/readHookOutput.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

const manifest = JSON.stringify({
  type: "module",
  devDependencies: { "@auaust/metalbrain": "*" },
});

function guard(
  command: string,
  {
    config = "{}",
  }: {
    readonly config?: string;
  } = {},
) {
  const project = createHostedProject({
    "package.json": manifest,
    "engrenage.config.ts": `export default ${config};`,
  });

  const { status, stdout, stderr } = runExecutable(
    project.root,
    ["metalbrain", "hook", "claude", "PreToolUse", "guardToolUse"],
    {
      cwd: project.root,
      tool_name: "Bash",
      tool_input: { command },
    },
  );

  expect(status, stderr).toBe(0);

  return stdout;
}

test.each([
  ["invalid shell", 'git commit -m "unterminated', "is not valid shell: "],
  ["zsh syntax", "git add ${(f)files}", "are a zsh feature: write POSIX sh"],
  ["a gate bypass", "git commit --no-verify", "commits go through the gate"],
  ["eslint:fix alone", "pnpm engrenage eslint:fix", "whole project"],
  [
    "eslint:fix with flags only",
    "cd x && pnpm exec engrenage eslint:fix --cache",
    "whole project",
  ],
])(
  "denies %s",
  (_case, command, reason) => {
    expect(guard(command)).toContain(reason);
  },
  binaryTimeout,
);

test.each(['git commit -m "message"', "pnpm engrenage eslint:fix src/a.ts"])(
  "lets `%s` through",
  (command) => {
    expect(guard(command)).toBe("");
  },
  binaryTimeout,
);

const comment = "METALBRAIN_ISSUE_BYPASS='planning issue comment' gh api -X PATCH repos/o/r/issues/comments/9 -f body='one two three'";

test(
  "a hook on an invalid engrenage config lets the command through with a message",
  () => {
    const { systemMessage } = readHookOutput(
      guard(comment, { config: "{ agents: { unknown: true } }" }),
    );

    expect(systemMessage).toMatch(
      /^metalbrain hook claude PreToolUse guardToolUse did not run/v,
    );

    expect(systemMessage).toContain('Unknown key "unknown"');
  },
  binaryTimeout,
);

test(
  "the lint check of an edit prints nothing for an ignored file",
  () => {
    const project = createHostedProject({
      "package.json": manifest,
      "engrenage.config.ts": "export default {};",
      "node_modules/ignored.ts": "const leftover = 1;\n",
    });

    const { status, stdout, stderr } = runExecutable(
      project.root,
      ["metalbrain", "hook", "claude", "PostToolUse", "lintEdit"],
      {
        cwd: project.root,
        tool_name: "Edit",
        tool_input: { file_path: project.resolve("node_modules/ignored.ts") },
      },
    );

    expect(status, stderr).toBe(0);
    expect(stdout).toBe("");
  },
  binaryTimeout,
);
