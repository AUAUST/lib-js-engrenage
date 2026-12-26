import {
  agentLoaderEntry,
  agentRuntimeEntry,
  agentsPackageSource,
  engrenageInstructions,
  instructionEntry,
} from "#tools/metalbrain/constants";
import type {
  AgentFiller,
  AgentRuleGenerator,
  InstructionEntry,
} from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { Extension, FileLocation, LoadedConfig } from "#project/config";
import type { StopCheck } from "#tools/metalbrain/types";
import type { File } from "#types";

/**
 * Owns the `agents` config key and slots, the `debt` line marker, the instruction
 * files and the `reference` directive, refused where metalbrain's package is
 * missing. Contributes engrenage's own instructions.
 */
export default {
  name: "@auaust/metalbrain",
  owns: {
    slots: {
      "agents.runtimes": {
        entry: agentRuntimeEntry,
      },
      "agents.instructions": {
        nameScope: "kind",
        packages: agentsPackageSource,
        entry: instructionEntry,
      },
      "agents.fillers": {
        entry: agentLoaderEntry,
      },
      "agents.rules": {
        entry: agentLoaderEntry,
      },
      "agents.stopChecks": {
        entry: agentLoaderEntry,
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
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface Slots {
      "agents.runtimes": AgentRuntime;
      "agents.instructions": InstructionEntry;
      "agents.fillers": AgentFiller<LoadedConfig>;
      "agents.rules": AgentRuleGenerator<LoadedConfig>;
      "agents.stopChecks": StopCheck;
    }
  }
}
