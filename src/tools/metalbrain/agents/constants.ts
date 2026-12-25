import { freeze } from "@auaust/toolkit/object";

import { structureInstructions } from "#project/structure/constants";
import { engrenageInstructions } from "#tools/metalbrain/constants";

/**
 * What engrenage contributes to the agents of a project listing it.
 */
export const agentContributions = freeze({
  // @debt true only while engrenage also ships metalbrain's texts, hiding one of its own it forgets to register
  shipsOthers: true,
  instructions: [...engrenageInstructions, ...structureInstructions],
} as const);
