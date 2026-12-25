import { loadInstructionInputs, writeAgentFiles } from "#metalbrain/commands";
import { installAgentsFile } from "#metalbrain/instructions";
import { agentsFile } from "#metalbrain/instructions/constants";
import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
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
      const source = await loadStepSource(context);

      await installAgentsFile(await loadInstructionInputs(source));

      await writeAgentFiles(source, { parts: ["instructions"] });
    },
  };
}
