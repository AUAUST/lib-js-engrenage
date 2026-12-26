import { expect, test } from "vitest";

import { createInitContext } from "#tests/helpers/createInitContext.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createAgentRulesStep } from "#tools/metalbrain/setup/createAgentRulesStep.ts";

test("offers the default rules preselected, planning's included", async () => {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "AGENTS.md": "Instructions\n",
    }),
    "{ github: { planning: true } }",
  );

  const context = await createInitContext(project.root);

  await createAgentRulesStep().plan(context);

  const { filesystem } = context;

  expect(await filesystem.exists(".claude/rules/github.md")).toBe(true);
  expect(await filesystem.exists(".claude/rules/issue-drafts.md")).toBe(true);
  expect(await filesystem.exists(".claude/rules/typescript.md")).toBe(true);
});
