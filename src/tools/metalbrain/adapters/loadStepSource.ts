import { awaitAll } from "@auaust/toolkit/async";
import type { ProjectSource } from "@auaust/metalbrain/commands";

import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import type { StepContext } from "#project/steps";

/**
 * What an init step on agent files reads of the project of `context`: its sync's
 * source, preferring the agents chosen during the run where the config names none.
 */
export async function loadStepSource(
  context: StepContext,
): Promise<ProjectSource> {
  const source = await loadProjectSource(context);

  return {
    ...source,
    async loadAgents() {
      const [
        agents,
        { preferred },
      ] = await awaitAll([source.loadAgents(), context.resolve("agents")]);

      return {
        ...agents,
        preferred: agents.preferred ?? preferred,
      };
    },
  };
}
