import { readFile } from "node:fs/promises";

import { resolveDataFile } from "#foundation/data";
import {
  formatReferenceMarker,
  getRegisteredTemplates,
} from "#metalbrain/instructions";
import { agentsFile, endMarker } from "#metalbrain/instructions/constants";
import { agentsTemplate } from "#tools/metalbrain/constants";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import { syncAgentFiles } from "#tools/metalbrain/setup/syncAgentFiles.ts";
import type { Step } from "#project/steps";

export function createAgentsStep(): Step {
  return {
    name: agentsFile,
    message: `Create ${agentsFile} with the shared agent instructions?`,
    async isMissing({ filesystem, getAgents }) {
      return (
        (getAgents()?.length ?? 0) > 0 && !(await filesystem.exists(agentsFile))
      );
    },
    async plan(context) {
      const { filesystem } = context;

      const template = resolveDataFile(agentsTemplate);

      const templates = await getRegisteredTemplates("section", {
        instructions: await loadInstructionRegistry(context),
      });

      const sections = templates.filter((section) => section.default);

      const references = sections
        .map(({ reference }) => {
          return formatReferenceMarker(reference);
        })
        .join("\n");

      const text = await readFile(template, "utf-8");

      const body = text.trimEnd();

      await filesystem.write(
        agentsFile,
        references === ""
          ? `${body}\n`
          : `${body}\n\n${references}\n${endMarker}\n`,
      );

      await syncAgentFiles(context);
    },
  };
}
