import { filterMap, pluck } from "@auaust/toolkit/array";

import { loadInstructionInputs } from "#metalbrain/commands";
import {
  addAgentRules,
  getMissingRuleTemplates,
} from "#metalbrain/instructions";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { Step } from "#project/steps";

export function createAgentRulesStep(): Step {
  return {
    name: "agent rules",
    message: "Choose shared coding rules for .claude/rules/?",
    async isMissing(context) {
      const agents = await context.resolve("agents");

      if (!hasPreferredAgents(agents)) {
        return false;
      }

      const missing = await getMissingRuleTemplates(
        await loadInstructionInputs(createProjectSource(context)),
      );

      return missing.some((template) => template.default);
    },
    async plan(context) {
      const { multiselect } = context;

      const inputs = await loadInstructionInputs(createProjectSource(context));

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
