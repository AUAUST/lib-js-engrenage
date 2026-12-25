import { expect, test, vi } from "vitest";

import { guardToolUse } from "#metalbrain/claude/checks/operations/guardToolUse.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { BinaryTrapFinder } from "#metalbrain/runtimes";

const { claudeHost } = createOwnHosts(createTestReporter);

function guard(command: string, host = claudeHost) {
  return guardToolUse(host, {
    cwd: createTemporaryProject({
      ".git/HEAD": "",
      ".config/metalbrain.mjs": "export default {};",
    }).root,
    tool_name: "Bash",
    tool_input: { command },
  });
}

function createSkiffTrap() {
  const findTrap: BinaryTrapFinder = (name) => {
    return name === "skiff" ? "skiff needs a harbour" : undefined;
  };

  return { words: ["skiff"], load: vi.fn(() => Promise.resolve(findTrap)) };
}

test.each([
  ["npx", "npx prettier x.md", "pnpm exec <bin>"],
  ["npm", "cd x;npm run build", "pnpm <script>"],
  ["sed", "/usr/bin/sed -i 's/a/b/' x.md", "suffix"],
  ["timeout", "timeout 3 ls", "timeout"],
  ["kill", "kill -9 -1", "PID"],
  ["killall", "'killall' node", "every process"],
  ["pkill", "pkill foo", "every process"],
  ["metalbrain", 'pnpm metalbrain backlog search "$(date)"', "single quotes"],
  ["a word starting with =", "[ a == b ]", "command path"],
  ["a substitution starting with =", "echo `=ls`", "command path"],
  ["a case branch starting with =", "case x in x)=ls;; esac", "command path"],
])("denies the trap of %s", async (_case, command, fix) => {
  await expect(guard(command)).resolves.toEqual({
    decision: "deny",
    reason: expect.stringContaining(fix),
  });
});

test("denies a trap its host states for its own program", async () => {
  await expect(
    guard("pnpm skiff sail", {
      ...claudeHost,
      loadGuards: () => {
        return Promise.resolve({
          listBinaryTraps: () => {
            return [createSkiffTrap()];
          },
        });
      },
    }),
  ).resolves.toEqual({ decision: "deny", reason: "skiff needs a harbour" });
});

test("loads no trap for a command holding no trap's word", async () => {
  const trap = createSkiffTrap();

  await guard(
    "FOO=1 pnpm vitest --timeout=5 src/metalbrain/a.ts ~/.npm skiffs",
    {
      ...claudeHost,
      loadGuards: () => Promise.resolve({ listBinaryTraps: () => [trap] }),
    },
  );

  expect(trap.load).not.toHaveBeenCalled();
});
