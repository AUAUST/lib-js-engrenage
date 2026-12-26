import { filterMap, pluck } from "@auaust/toolkit/array";

import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { Step, StepContext } from "#project/steps";

async function loadParts({ context: { root } }: StepContext) {
  const [
    { loadInstructionInputs },
    { addAgentRules, getMissingRuleTemplates },
    { hasPreferredAgents },
  ] = await Promise.all([
    loadMetalbrain(root, "commands"),
    loadMetalbrain(root, "instructions"),
    loadMetalbrain(root, "runtimes"),
  ]);

  return {
    loadInstructionInputs,
    addAgentRules,
    getMissingRuleTemplates,
    hasPreferredAgents,
  };
}

export function createAgentRulesStep(): Step {
  return {
    name: "agent rules",
    message: "Choose shared coding rules for .claude/rules/?",
    async isMissing(context) {
      if (!(await declaresMetalbrain(context.context.root))) {
        return false;
      }

      const {
        loadInstructionInputs,
        getMissingRuleTemplates,
        hasPreferredAgents,
      } = await loadParts(context);

      const source = await loadStepSource(context);

      if (!hasPreferredAgents(await source.loadAgents())) {
        return false;
      }

      const missing = await getMissingRuleTemplates(
        await loadInstructionInputs(source),
      );

      return missing.some((template) => template.default);
    },
    async plan(context) {
      const { multiselect } = context;

      const {
        loadInstructionInputs,
        addAgentRules,
        getMissingRuleTemplates,
      } = await loadParts(context);

      const inputs = await loadInstructionInputs(await loadStepSource(context));

      const templates = await getMissingRuleTemplates(inputs);

      const missing = templates.filter(({ name }) => name !== "backlog");

      const names = await multiselect(
        "Choose rules to add",
        pluck(missing, "name"),
        filterMap(missing, (template) => template.default, "name"),
      );

      await addAgentRules(inputs, names);
    },
  };
}
