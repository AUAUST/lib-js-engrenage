import { freeze } from "@auaust/toolkit/object";

import { structureInstructions } from "#project/structure/constants";
import { engrenageInstructions } from "#tools/metalbrain/constants";

/**
 * What engrenage contributes to the agents of a project listing it.
 */
export const agentContributions = freeze({
  instructions: [...engrenageInstructions, ...structureInstructions],
} as const);
