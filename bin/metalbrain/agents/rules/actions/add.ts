import { cancel, isCancel, multiselect } from "@clack/prompts";

import { getRunContext } from "@auaust/extendo";

import {
  addAgentRules,
  getMissingRuleTemplates,
} from "#metalbrain/instructions";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  name?: string,
): Promise<void> {
  const project = await host.loadProject();

  const inputs = await project.loadInstructionInputs();

  let names: string[];

  if (name !== undefined) {
    names = [name];
  } else {
    const missing = await getMissingRuleTemplates(inputs);

    if (missing.length === 0) {
      return void getRunContext().reporter.log(
        "All available agent rules are already installed.",
      );
    }

    if (!process.stdin.isTTY) {
      throw new Error(
        "Rule selection needs an interactive terminal; use metalbrain agents rules add <name> instead.",
      );
    }

    const selected = await multiselect({
      message: "Choose missing rules to add",
      options: missing.map((template) => {
        return {
          value: template.name,
          label: template.title,
          hint: `${template.category}: ${template.description} (${template.paths?.join(", ") ?? "All files"})`,
        };
      }),
      initialValues: missing
        .filter((template) => template.default)
        .map(({ name: rule }) => rule),
      required: false,
    });

    if (isCancel(selected)) {
      cancel("Cancelled, nothing was written.");
      process.exitCode = 130;

      return;
    }

    names = selected;
  }

  if (names.length === 0) {
    return;
  }

  await addAgentRules(inputs, names);

  await project.settle();
}
