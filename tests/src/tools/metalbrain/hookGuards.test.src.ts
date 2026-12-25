import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

function guard(command: string) {
  const project = createTemporaryProject({
    ".git/HEAD": "",
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default {};",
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
