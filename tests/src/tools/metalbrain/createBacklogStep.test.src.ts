import { expect, test } from "vitest";

import { createInitContext } from "#tests/helpers/createInitContext.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createBacklogStep } from "#tools/metalbrain/setup/createBacklogStep.ts";

test("installs curation and analysis, with the analyser agent", async () => {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "Instructions\n",
    }),
  );

  const context = await createInitContext(project.root);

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
