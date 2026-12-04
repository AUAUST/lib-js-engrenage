import { cancel, isCancel, multiselect } from "@clack/prompts";

import {
  addAgentRules,
  getMissingRuleTemplates,
} from "#metalbrain/instructions/index.ts";
import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadAgentInputs } from "#tools/metalbrain/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (name?: string): Promise<void> {
  const config = await loadRunConfig();

  const inputs = await loadAgentInputs(config);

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

  await settleChanges(config, {
    check: false,
  });
}
