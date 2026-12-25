import {
  agentLoaderEntry,
  agentRuntimeEntry,
  agentsPackageSource,
  agentsTarget,
  engrenageInstructions,
  instructionEntry,
  recordFiles,
  rulesDirectory,
  statsDirectory,
  wordCapsFile,
} from "#tools/metalbrain/constants";
import type { AgentFileCheck } from "#metalbrain/commands";
import type {
  AgentFiller,
  AgentRuleGenerator,
  InstructionEntry,
} from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { Extension, FileLocation, LoadedConfig } from "#project/config";
import type { SyncTarget } from "#project/sync";
import type { PackPluginFactory } from "#tools/eslint";
import type { StopCheck } from "#tools/metalbrain/types";
import type { File } from "#types";

function declareCheck(
  name: AgentFileCheck,
  reads: readonly string[] = [],
): SyncTarget {
  return {
    name,
    stage: "check",
    reads,
    async load() {
      const {
        createAgentFileCheck,
      } = await import("#tools/metalbrain/adapters/createAgentFileCheck.ts");

      return createAgentFileCheck(name);
    },
  };
}

/**
 * Owns the `agents` config key and slots, the `debt` line marker, the instruction
 * and record files, the generated rules, the stats directory, the word caps
 * and the `reference` directive. Syncs and checks agent files, and contributes
 * engrenage's own instructions and metalbrain's lint plugin.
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
      "agents.stats": {
        title: "Agent stats",
        committed: false,
        locate(): FileLocation {
          return { directory: statsDirectory };
        },
      },
      "state.wordCaps": {
        title: "Word caps",
        locate(): FileLocation {
          return { file: wordCapsFile };
        },
      },
      "agents.instructions": {
        async locate(config): Promise<FileLocation | undefined> {
          const { instructionFiles } = await config.resolve("agents");

          return { globs: instructionFiles };
        },
      },
      "agents.logs": {
        title: "Agent records",
        appendOnly: true,
        formatted: false,
        async locate(config): Promise<FileLocation | undefined> {
          const { preferred } = await config.resolve("agents");

          return (preferred?.length ?? 0) === 0
            ? undefined
            : { globs: recordFiles };
        },
      },
      "agents.generatedRules": {
        title: "Agent rules",
        generated: true,
        async locate(config): Promise<FileLocation | undefined> {
          const { preferred } = await config.resolve("agents");

          if ((preferred?.length ?? 0) === 0) {
            return;
          }

          const rules = await config.context.registry.contributions(
            "agents.rules",
            config,
          );

          if (rules.length === 0) {
            return;
          }

          return {
            globs: rules.flatMap(({ entry }) => {
              return [
                `${rulesDirectory}/${entry.name}.md`,
                `${rulesDirectory}/${entry.name}/**/*.md`,
              ];
            }),
          };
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
    "eslint.packs": [
      {
        async load(): Promise<PackPluginFactory> {
          const {
            createLintPlugin,
          } = await import("#tools/metalbrain/adapters/createLintPlugin.ts");

          return createLintPlugin;
        },
      },
    ],
    "agents.instructions": engrenageInstructions,
    "sync.targets": [
      {
        name: agentsTarget,
        stage: "write",
        reads: ["tsconfig"],
        produces: ["agents.instructions"],
        async load() {
          const {
            syncAgents,
          } = await import("#tools/metalbrain/setup/syncAgents.ts");

          return syncAgents;
        },
      },
      declareCheck("records"),
      declareCheck("table-cells", ["agents.instructions"]),
      declareCheck("fragment-files", ["agents.instructions"]),
      declareCheck("citations", ["agents.instructions"]),
      declareCheck("readings"),
      declareCheck("word-caps", ["agents.instructions"]),
    ],
    "sync.done": [
      {
        async load() {
          const {
            reportSyncedAgentFiles,
          } = await import("#tools/metalbrain/operations/reportSyncedAgentFiles.ts");

          return reportSyncedAgentFiles;
        },
      },
    ],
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
