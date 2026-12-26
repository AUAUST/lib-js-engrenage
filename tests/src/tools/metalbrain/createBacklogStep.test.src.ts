import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createBacklogStep } from "#tools/metalbrain/setup/createBacklogStep.ts";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";

test("installs curation and analysis, with the analyser agent", async () => {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "Instructions\n",
    }),
  );

  const context = await createStepContext({
    config: await loadConfig(project.root),
    prompter: createPrompter({ yes: true }),
  });

  await createBacklogStep().plan(context);

  const { filesystem } = context;

  expect(await filesystem.glob(".claude/skills/*/SKILL.md")).toEqual([
    ".claude/skills/analysis/SKILL.md",
    ".claude/skills/curation/SKILL.md",
  ]);

  expect(await filesystem.glob(".claude/agents/*.md")).toEqual([
    ".claude/agents/analyser.md",
  ]);
});
