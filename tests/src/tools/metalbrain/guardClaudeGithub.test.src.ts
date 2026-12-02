import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/utils/createTemporaryProject";
import { guardClaudeGithub } from "#tools/metalbrain/operations/guardClaudeGithub";
import { guardClaudeToolUse } from "#tools/metalbrain/operations/guardClaudeToolUse";

test("loads the config of the project holding a shell inside a dependency", async () => {
  const dependency = "node_modules/.pnpm/x/node_modules/@auaust/engrenage";

  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default {};",
    [`${dependency}/package.json`]: '{"type":"module"}',
    [`${dependency}/engrenage.config.ts`]: "export default { unknown: true };",
  });

  const verdict = await guardClaudeGithub({
    cwd: project.resolve(dependency),
    tool_input: { command: "gh issue create --title x" },
  });

  expect(verdict).toEqual({
    decision: "deny",
    reason: expect.stringContaining("create issues as drafts"),
  });
});

test("routes `gh api` issue reads to the issue gate", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default {};",
  });

  const verdict = await guardClaudeToolUse({
    tool_name: "Bash",
    cwd: project.root,
    tool_input: { command: "gh api repos/o/r/issues/5/sub_issues" },
  });

  expect(verdict).toEqual({
    decision: "deny",
    reason: expect.stringContaining("planning issue read"),
  });
});
