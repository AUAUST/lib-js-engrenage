import { expect, test } from "vitest";

import { guardGit } from "#metalbrain/claude/checks/operations/guardGit.ts";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";

const { claudeHost } = createEngrenageHosts();

function guard(command: string) {
  return guardGit(claudeHost, {
    cwd: process.cwd(),
    tool_input: { command },
  });
}

test("denies a command that is not valid shell", async () => {
  await expect(guard(`git commit -m "unterminated`)).resolves.toEqual({
    decision: "deny",
    reason: expect.stringContaining("the command is not valid shell: "),
  });
});

test("denies zsh-only syntax, asking for POSIX sh", async () => {
  await expect(guard("git add ${(f)files}")).resolves.toEqual({
    decision: "deny",
    reason: expect.stringContaining("are a zsh feature: write POSIX sh"),
  });
});

test("lets a valid command without a bypass through", async () => {
  await expect(guard(`git commit -m "message"`)).resolves.toBeUndefined();
});
