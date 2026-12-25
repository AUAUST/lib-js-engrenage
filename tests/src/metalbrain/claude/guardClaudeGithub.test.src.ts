import { describe, expect, test } from "vitest";

import { guardGithub } from "#metalbrain/claude/checks/operations/guardGithub.ts";
import { guardToolUse } from "#metalbrain/claude/checks/operations/guardToolUse.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createOwnHosts } from "#tests/helpers/createOwnHosts.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const { claudeHost } = createOwnHosts(createTestReporter);

test("loads the config of the project holding a shell inside a dependency", async () => {
  const dependency = "node_modules/.pnpm/x/node_modules/@auaust/engrenage";

  const project = createTemporaryProject({
    ".git/HEAD": "",
    ".config/metalbrain.mjs": "export default {};",
    [`${dependency}/package.json`]: '{"type":"module"}',
    [`${dependency}/.config/metalbrain.mjs`]: "export default { unknown: true };",
  });

  const verdict = await guardGithub(claudeHost, {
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
    ".git/HEAD": "",
    ".config/metalbrain.mjs": "export default {};",
  });

  const verdict = await guardToolUse(claudeHost, {
    tool_name: "Bash",
    cwd: project.root,
    tool_input: { command: "gh api repos/o/r/issues/5/sub_issues" },
  });

  expect(verdict).toEqual({
    decision: "deny",
    reason: expect.stringContaining("planning issue read"),
  });
});

describe("a bypassed comment edit by id through `gh api`", () => {
  const words = (count: number) => {
    return Array.from({ length: count }, () => "word").join(" ");
  };

  function guard(body: string) {
    const project = createCheckout("acme/site", {
      ".config/metalbrain.mjs": "export default { wordCaps: { mode: 'deny' } };",
      "long.md": words(200),
      "short.md": words(20),
    });

    return guardGithub(claudeHost, {
      cwd: project.root,
      tool_input: {
        command: `METALBRAIN_ISSUE_BYPASS='planning issue comment' gh api -X PATCH repos/o/r/issues/comments/9 ${body}`,
      },
    });
  }

  test.each(["-F body=@short.md", `-f body='${words(20)}'`])(
    "passes with %s within the word caps",
    async (body) => {
      await expect(guard(body)).resolves.toBeUndefined();
    },
  );

  test.each(["-F body=@long.md", `-f body='${words(200)}'`])(
    "is denied for the word caps with %s",
    async (body) => {
      await expect(guard(body)).resolves.toEqual({
        decision: "deny",
        reason: expect.stringContaining("200"),
      });
    },
  );

  test("is denied for an uncitable path", async () => {
    await expect(guard("-f body='see `.ai/scratchpad.md`'")).resolves.toEqual({
      decision: "deny",
      reason: expect.stringContaining("the body cites `.ai/scratchpad.md`,"),
    });
  });

  test("is denied through `--input`", async () => {
    await expect(guard("--input c.json")).resolves.toEqual({
      decision: "deny",
      reason: expect.stringContaining("`gh issue comment`"),
    });
  });
});
