import { expect, test } from "vitest";

import { checkAgentFiles } from "#metalbrain/commands";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const rules = "@auaust/engrenage/metalbrain/rules";

async function report(files: Record<string, string> = {}) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: true } };',
    ...files,
  });

  const reporter = createTestReporter();

  await checkAgentFiles(await loadOwnSource(project.root, reporter), {
    checks: [],
    reports: ["missing-rules"],
  });

  return reporter.messages.filter(({ text }) => {
    return text.includes("default agent rules");
  });
}

test("hints at the missing default rules of active extensions, naming the command installing them", async () => {
  const [hint, ...rest] = await report();

  expect(rest).toEqual([]);

  expect(hint?.level).toBe("info");

  expect(hint?.text).toContain("github, issue-drafts");

  expect(hint?.text).toContain("pnpm metalbrain agents rules add <name>");
});

test("stays silent once the project holds every default rule of its active extensions", async () => {
  expect(
    await report({
      ".claude/rules/github.md": `<!-- @reference ${rules}/github.md -->\n<!-- @end -->\n`,
      ".claude/rules/issue-drafts.md": `<!-- @reference ${rules}/issue-drafts.md -->\n<!-- @end -->\n`,
    }),
  ).toEqual([]);
});
