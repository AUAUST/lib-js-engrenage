import { expect, test } from "vitest";

import { guardClaudeShell } from "#tools/metalbrain/operations/guardClaudeShell.ts";

function guard(command: string) {
  return guardClaudeShell({
    tool_input: { command },
  });
}

test.each([
  ["eslint:fix without files", "pnpm engrenage eslint:fix", "whole project"],
  [
    "eslint:fix with flags only",
    "cd x && pnpm exec engrenage eslint:fix --cache",
    "whole project",
  ],
  ["a trap of metalbrain's own", "npx prettier x.md", "pnpm exec <bin>"],
])("denies %s", (_case, command, fix) => {
  expect(guard(command)).toEqual({
    decision: "deny",
    reason: expect.stringContaining(fix),
  });
});

test("passes eslint:fix with files", () => {
  expect(guard("pnpm engrenage eslint:fix src/a.ts")).toBeUndefined();
});
