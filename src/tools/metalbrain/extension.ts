import type {
  InstructionContribution,
  SiteContribution,
} from "@auaust/metalbrain/instructions";

import {
  engrenageInstructions,
  stopCheckEntry,
  unreadInstructionSlot,
  unreadLogSlot,
  unreadSiteSlot,
} from "#tools/metalbrain/constants";
import type { BuiltinExtension, FileLocation } from "#project/config";
import type { LogContribution, StopCheck } from "#tools/metalbrain/types";
import type { File } from "#types";

/**
 * Owns the `agents` config key and slots, `agents.instructions`, `agents.sites`
 * and `agents.logs` as metalbrain's package declares them, the `debt` line
 * marker, the instruction files and the `reference` directive, refused where
 * that package is missing. Contributes engrenage's own instructions.
 */
export default {
  name: "@auaust/metalbrain",
  owns: {
    slots: {
      "agents.instructions": unreadInstructionSlot,
      "agents.sites": unreadSiteSlot,
      "agents.logs": unreadLogSlot,
      "agents.stopChecks": {
        entry: stopCheckEntry,
      },
    },
    keys: {
      agents: {
        scope: "project",
        input: "agents",
        async load() {
          const {
            agentsSection,
          } = await import("#tools/metalbrain/config/sections/agentsSection.ts");

          return agentsSection;
        },
      },
    },
    markers: {
      debt: true,
    },
    files: {
      "agents.instructions": {
        async locate(config): Promise<FileLocation | undefined> {
          const { instructionFiles } = await config.resolve("agents");

          return { globs: instructionFiles };
        },
      },
    },
    directives: {
      reference: {
        async files(config): Promise<readonly File[]> {
          const {
            listAgentReferenceFiles,
          } = await import("#tools/metalbrain/operations/listAgentReferenceFiles.ts");

          return listAgentReferenceFiles(config);
        },
        async load() {
          const {
            fillReferenceBlock,
          } = await import("#tools/metalbrain/operations/fillReferenceBlock.ts");

          return fillReferenceBlock;
        },
      },
    },
  },
  contributes: {
    "agents.instructions": engrenageInstructions,
  },
  async loadPackageSlots(root) {
    const { loadContributionSlots } = await import("#tools/metalbrain/package");

    return loadContributionSlots(root);
  },
} satisfies BuiltinExtension;

declare global {
  namespace Engrenage {
    interface Slots {
      // @debt a bare list of definitions type-checks here and is then refused, as nexus types a contribution as a bare list whatever the version its slot requires
      "agents.instructions": InstructionContribution;
      "agents.sites": SiteContribution;
      "agents.logs": LogContribution;
      "agents.stopChecks": StopCheck;
    }
  }
}
