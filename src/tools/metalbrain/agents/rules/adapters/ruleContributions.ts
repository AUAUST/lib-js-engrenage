import { freeze } from "@auaust/toolkit/object";
import type { AgentRuleGenerator } from "@auaust/metalbrain/instructions";

import { projectMapRule } from "#project/structure/constants";

const projectMap: AgentRuleGenerator = {
  name: projectMapRule,
  async load({ root, rulesDirectory }) {
    const { loadConfig } = await import("#project/config");

    const { describeProjectDirectories } = await import("#project/structure");

    return describeProjectDirectories(await loadConfig(root), rulesDirectory);
  },
};

/**
 * The rules engrenage generates in a project listing it, versioned as metalbrain
 * reads those of any package.
 */
export const ruleContributions = freeze({
  version: "1.0",
  entries: [projectMap],
} as const);
