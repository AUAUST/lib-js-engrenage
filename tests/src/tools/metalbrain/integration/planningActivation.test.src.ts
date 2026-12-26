import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

async function describePlanning(repository: string, options?: string) {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": JSON.stringify({
        name: "app",
        type: "module",
        repository,
      }),
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "Instructions\n",
      ".claude/rules/issue-drafts.md": "<!-- @reference @auaust/metalbrain/rules/issue-drafts.md -->\n<!-- @end -->\n",
    }),
    options,
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  expect(await runSync(config, { names: ["agents", "readings"] })).toEqual([]);

  const resources = await config.resolve("resources");

  const installed = await config.context.filesystem.glob([".claude/**"]);

  return {
    snapshot: resources.get("state.github") !== undefined,
    files: installed.filter((file) => {
      return /planning|issue-drafts|planner|consultant|merger/u.test(file);
    }),
  };
}

describe("GitHub planning activation", { timeout: binaryTimeout }, () => {
  test("stays off without a github.com repository", async () => {
    expect(await describePlanning("https://gitlab.com/o/app.git")).toEqual({
      snapshot: false,
      files: [],
    });
  });

  test("is on by default for a github.com repository", async () => {
    const { snapshot, files } = await describePlanning("github:o/app");

    expect(snapshot).toBe(true);
    expect(files).toContain(".claude/rules/planning-sheet.md");
    expect(files).toContain(".claude/rules/issue-drafts.md");
  });

  test("a sync without planning removes its rules and installs none of its agents", async () => {
    const { files } = await describePlanning(
      "github:o/app",
      "{ github: { planning: false } }",
    );

    expect(files).toEqual([]);
  });
});
