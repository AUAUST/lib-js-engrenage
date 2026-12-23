import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncGeneratedRules } from "#tools/metalbrain";

test("writes the directory description an extension contributes as given", async () => {
  const text = "# Design\n\n<!-- @word-caps -->\n<!-- @end -->";

  const description = {
    name: "design/tokens",
    paths: ["design/**"],
    text,
  };

  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": `export default {
      agents: { preferred: ["claude"] },
      extensions: [{ name: "fixture", contributes: { "agents.rules": [{ name: "design", load: async () => async () => [${JSON.stringify(description)}] }] } }],
    };`,
  });

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await syncGeneratedRules(config);

  await expect(
    config.context.filesystem.read(".claude/rules/design/tokens.md"),
  ).resolves.toBe(`---\npaths:\n  - design/**\n---\n\n${text}\n`);
});
