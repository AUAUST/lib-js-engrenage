import type {
  AgentFiller,
  AgentRuleGenerator,
  InstructionEntry,
} from "@auaust/metalbrain/instructions";

import {
  agentFillerEntry,
  agentRuleEntry,
  engrenageInstructions,
  stopCheckEntry,
} from "#tools/metalbrain/constants";
import type {
  BuiltinExtension,
  FileLocation,
  LoadedConfig,
} from "#project/config";
import type { StopCheck } from "#tools/metalbrain/types";
import type { File } from "#types";

/**
 * Owns the `agents` config key and slots, `agents.instructions` as metalbrain's
 * package declares it, the `debt` line marker, the instruction files and the
 * `reference` directive, refused where that package is missing. Contributes
 * engrenage's own instructions.
 */
export default {
  name: "@auaust/metalbrain",
  owns: {
    slots: {
      "agents.instructions": {
        nameScope: "kind",
      },
      "agents.fillers": {
        entry: agentFillerEntry,
      },
      "agents.rules": {
        entry: agentRuleEntry,
      },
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
    const { loadInstructionSlot } = await import("#tools/metalbrain/package");

    const slot = await loadInstructionSlot(root);

    return slot === undefined ? {} : { "agents.instructions": slot };
  },
} satisfies BuiltinExtension;

declare global {
  namespace Engrenage {
    interface Slots {
      "agents.instructions": InstructionEntry;
      "agents.fillers": AgentFiller<LoadedConfig>;
      "agents.rules": AgentRuleGenerator<LoadedConfig>;
      "agents.stopChecks": StopCheck;
    }
  }
}
