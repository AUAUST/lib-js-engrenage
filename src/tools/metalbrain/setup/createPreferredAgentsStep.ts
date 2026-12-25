import { loadAgentNames } from "#tools/metalbrain/operations/loadAgentNames.ts";
import type { Step } from "#project/steps";

export function createPreferredAgentsStep(): Step {
  return {
    name: "preferred agents",
    isMissing({ getAgents }) {
      return getAgents() === undefined;
    },
    async plan(step) {
      const { context, multiselect, setAgents } = step;

      const chosen = await multiselect(
        "Which coding agents do you use?",
        await loadAgentNames(step),
      );

      setAgents(chosen);

      if (context.configFile !== undefined) {
        context.reporter.log(
          `Add agents.preferred: ${JSON.stringify(chosen)} to ${context.configFile} to persist the preferences.`,
        );
      }
    },
  };
}
