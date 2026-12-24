import { expect, test } from "vitest";

import { guardShell } from "#metalbrain/claude/checks/operations/guardShell.ts";
import { claudeHost } from "#tools/metalbrain/adapters/claudeHost.ts";

function guard(command: string) {
  return guardShell(claudeHost, {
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
])("denies %s", async (_case, command, fix) => {
  await expect(guard(command)).resolves.toEqual({
    decision: "deny",
    reason: expect.stringContaining(fix),
  });
});

test("passes eslint:fix with files", async () => {
  await expect(
    guard("pnpm engrenage eslint:fix src/a.ts"),
  ).resolves.toBeUndefined();
});
