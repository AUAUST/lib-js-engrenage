import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createAgentsStep, createClaudeSettingsStep } from "#tools/metalbrain";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";

async function createContext(options: string) {
  const project = hostMetalbrain(
    createHostedProject(
      {
        "package.json": '{"name":"@acme/fixture","type":"module","repository":"github:acme/fixture"}',
        ".config/engrenage.mjs": "export default {};\n",
        "CLAUDE.md": "@AGENTS.md\n",
      },
      options,
    ),
  );

  const context = await createStepContext({
    config: await loadConfig(project.root),
    prompter: createPrompter({ yes: true }),
  });

  context.setAgents(["claude"]);

  return context;
}

test("installs the agent files of a project with metalbrain's own config, for the agents chosen during init", async () => {
  const context = await createContext('{ compass: "sections/compass.md" }');

  await createAgentsStep().plan(context);

  await expect(context.filesystem.read("AGENTS.md")).resolves.toContain(
    "sections/compass.md",
  );

  const step = createClaudeSettingsStep();

  await expect(step.isMissing(context)).resolves.toBe(true);

  await step.plan(context);

  await expect(
    context.filesystem.exists(".claude/settings.json"),
  ).resolves.toBe(true);
});

test("leaves alone the settings metalbrain's own config declines", async () => {
  const context = await createContext("{ claudeSettings: false }");

  await expect(createClaudeSettingsStep().isMissing(context)).resolves.toBe(
    false,
  );
});
