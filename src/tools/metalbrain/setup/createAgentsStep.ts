import { loadInstructionInputs } from "#metalbrain/commands";
import { installAgentsFile } from "#metalbrain/instructions";
import { agentsFile } from "#metalbrain/instructions/constants";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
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
      await installAgentsFile(
        await loadInstructionInputs(createProjectSource(context)),
      );

      await syncAgentFiles(context);
    },
  };
}
