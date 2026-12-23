import { cancel, isCancel, multiselect } from "@clack/prompts";

import { getRunContext } from "@auaust/extendo";
import { empty } from "@auaust/toolkit";

import { addAgentSkills, getInstructionTemplates } from "#metalbrain/runtimes";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { loadAgentInputs } from "#tools/metalbrain";

type AgentInputs = Awaited<ReturnType<typeof loadAgentInputs>>;

async function getNames(inputs: AgentInputs, name: string | undefined) {
  if (name !== undefined) {
    return [name];
  }

  const { filesystem } = inputs;

  const { skills: templates } = await getInstructionTemplates(inputs);

  const installed = await Promise.all(
    templates.map(async ({ files }) => {
      const exist = await Promise.all(
        files.map(({ file }) => filesystem.exists(file)),
      );

      return exist.every(Boolean);
    }),
  );

  const missing = templates.filter((_, index) => !installed[index]);

  if (missing.length === 0) {
    return void getRunContext().reporter.log(
      "All available agent skills are already installed.",
    );
  }

  if (!process.stdin.isTTY) {
    throw new Error(
      "Skill selection needs an interactive terminal; use metalbrain agents skills add <name> instead.",
    );
  }

  const selected = await multiselect({
    message: "Choose missing skills to add",
    options: missing.map((template) => {
      return {
        value: template.name,
        label: template.title,
        hint: `${template.category}: ${template.description}`,
      };
    }),
    initialValues: missing
      .filter((template) => template.default)
      .map(({ name: skill }) => skill),
    required: false,
  });

  if (!isCancel(selected)) {
    return selected;
  }

  cancel("Cancelled, nothing was written.");

  process.exitCode = 130;
}

export default async function (name?: string): Promise<void> {
  const config = await loadRunConfig();

  const inputs = await loadAgentInputs(config);

  const names = await getNames(inputs, name);

  if (empty(names)) {
    return;
  }

  await addAgentSkills(inputs, names);

  await settleChanges(config, {
    check: false,
  });
}
