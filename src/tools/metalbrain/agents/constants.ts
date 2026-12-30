import { freeze } from "@auaust/toolkit/object";

import { instructionVersion, siteVersion } from "#constants";
import { structureInstructions } from "#project/structure/constants";
import { changesetInstructions } from "#tools/changesets/constants";
import { engrenageInstructions } from "#tools/metalbrain/constants";
import { registrySites } from "#tools/pnpm/constants";
import { appDocsSites, themeDocsSites } from "#tools/shopify/constants";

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
  sites: {
    version: siteVersion,
    entries: [
      ...registrySites.entries,
      ...appDocsSites.entries,
      ...themeDocsSites.entries,
    ],
  },
} as const);
