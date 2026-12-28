import { expect, test, vi } from "vitest";

import { toPromise } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { createInitContext } from "#tests/helpers/createInitContext.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createAgentSetupStep } from "#tools/metalbrain";

async function createContext(
  options: string,
  files: Readonly<Record<string, string>> = {},
) {
  const project = hostMetalbrain(
    createHostedProject(
      {
        "package.json": '{"name":"@acme/fixture","type":"module","repository":"github:acme/fixture"}',
        ".config/engrenage.mjs": "export default {};\n",
        ...files,
      },
      options,
    ),
  );

  const context = await createInitContext(project.root);

  context.setAgents(["claude"]);

  return context;
}

test("installs every part metalbrain's setup lacks, for the agents chosen during init, then lacks nothing", async () => {
  const context = await createContext('{ compass: "Acme ships widgets." }');

  const step = createAgentSetupStep();

  await expect(step.isMissing(context)).resolves.toBe(true);

  await step.plan(context);

  const { filesystem } = context;

  await expect(filesystem.read("AGENTS.md")).resolves.toContain(
    "sections/compass.md",
  );

  for (const file of [
    ".claude/settings.json",
    ".claude/rules/github.md",
    ".claude/rules/issue-drafts.md",
    ".claude/rules/typescript.md",
    ".ai/scratchpad.md",
  ]) {
    expect(await filesystem.exists(file), file).toBe(true);
  }

  expect(await filesystem.glob(".claude/skills/*/SKILL.md")).toEqual([
    ".claude/skills/analysis/SKILL.md",
    ".claude/skills/curation/SKILL.md",
  ]);

  expect(await filesystem.glob(".claude/agents/*.md")).toEqual([
    ".claude/agents/analyser.md",
  ]);

  await expect(step.isMissing(context)).resolves.toBe(false);
});

test("asks of each part once, installing the choices made and none declined", async () => {
  const context = await createContext("{ claudeSettings: false }", {
    "AGENTS.md": "# Agents\n",
  });

  const confirm = vi.fn((message: string) => {
    return toPromise(startsWith(message, "Add shared rules"));
  });

  await createAgentSetupStep().plan({
    ...context,
    confirm,
    multiselect: () => toPromise([]),
  });

  expect(confirm.mock.calls).toEqual([
    [expect.stringMatching(/^Add shared rules to .*\?$/u), true],
    [expect.stringMatching(/^Set up the shared backlog .*\?$/u), true],
  ]);

  expect(context.filesystem.changes()).toEqual([]);
});
