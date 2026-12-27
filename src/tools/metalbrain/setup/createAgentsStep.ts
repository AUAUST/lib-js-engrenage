import { awaitAll } from "@auaust/toolkit/async";

import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
import { agentsFile } from "#tools/metalbrain/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { Step } from "#project/steps";

export function createAgentsStep(): Step {
  return {
    name: agentsFile,
    message: `Create ${agentsFile} with the shared agent instructions?`,
    async isMissing({ context: { root }, filesystem, getAgents }) {
      return (
        (await declaresMetalbrain(root)) &&
        (getAgents()?.length ?? 0) > 0 &&
        !(await filesystem.exists(agentsFile))
      );
    },
    async plan(context) {
      const { root } = context.context;

      const [
        { loadInstructionInputs, writeAgentFiles },
        { installAgentsFile },
      ] = await awaitAll([
        loadMetalbrain(root, "commands"),
        loadMetalbrain(root, "instructions"),
      ]);

      const source = await loadStepSource(context);

      await installAgentsFile(await loadInstructionInputs(source));

      await writeAgentFiles(source, { parts: ["instructions"] });
    },
  };
}
