import { freeze } from "@auaust/toolkit/object";

import { instructionVersion } from "#constants";
import { structureInstructions } from "#project/structure/constants";
import { changesetInstructions } from "#tools/changesets/constants";
import { engrenageInstructions } from "#tools/metalbrain/constants";

/**
 * What engrenage contributes to the agents of a project listing it.
 */
export const agentContributions = freeze({
  instructions: {
    version: instructionVersion,
    entries: [
      ...engrenageInstructions.entries,
      ...changesetInstructions.entries,
      ...structureInstructions.entries,
    ],
  },
} as const);
