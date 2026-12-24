import {
  agentLoaderEntry,
  agentRuntimeEntry,
  agentsPackageSource,
  agentsTarget,
  compassFiller,
  engrenageInstructions,
  instructionEntry,
  recordFiles,
  rulesDirectory,
  statsDirectory,
  wordCapsFile,
} from "#tools/metalbrain/constants";
import type {
  AgentFiller,
  AgentRuleGenerator,
  InstructionEntry,
} from "#metalbrain/instructions";
import type { AgentRuntime } from "#metalbrain/runtimes";
import type { Extension, FileLocation, LoadedConfig } from "#project/config";
import type { Plugin } from "#tools/eslint";
import type { File } from "#types";

/**
 * Owns the `agents` config key and slots, the `debt` line marker, the instruction
 * and record files, the generated rules, the stats directory, the word caps and
 * the `reference` directive. Syncs and checks agent files, and contributes the
 * `@compass` filler, engrenage's own instructions and metalbrain's lint plugin.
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
        async load(): Promise<Plugin> {
          const {
            lintPlugin,
          } = await import("#tools/metalbrain/adapters/lintPlugin.ts");

          return lintPlugin;
        },
      },
    ],
    "agents.instructions": engrenageInstructions,
    "agents.fillers": [
      {
        name: compassFiller,
        async load() {
          const {
            fillCompass,
          } = await import("#tools/metalbrain/operations/fillCompass.ts");

          return fillCompass;
        },
      },
    ],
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
      {
        name: "records",
        stage: "check",
        async load() {
          const {
            checkRecords,
          } = await import("#tools/metalbrain/setup/checkRecords.ts");

          return checkRecords;
        },
      },
      {
        name: "table-cells",
        stage: "check",
        reads: ["agents.instructions"],
        async load() {
          const {
            checkTableCells,
          } = await import("#tools/metalbrain/setup/checkTableCells.ts");

          return checkTableCells;
        },
      },
      {
        name: "fragment-files",
        stage: "check",
        reads: ["agents.instructions"],
        async load() {
          const {
            checkFragmentFiles,
          } = await import("#tools/metalbrain/setup/checkFragmentFiles.ts");

          return checkFragmentFiles;
        },
      },
      {
        name: "citations",
        stage: "check",
        reads: ["agents.instructions"],
        async load() {
          const {
            checkCitations,
          } = await import("#tools/metalbrain/setup/checkCitations.ts");

          return checkCitations;
        },
      },
      {
        name: "readings",
        stage: "check",
        async load() {
          const {
            checkReadings,
          } = await import("#tools/metalbrain/setup/checkReadings.ts");

          return checkReadings;
        },
      },
      {
        name: "word-caps",
        stage: "check",
        reads: ["agents.instructions"],
        async load() {
          const {
            checkWordCaps,
          } = await import("#tools/metalbrain/setup/checkWordCaps.ts");

          return checkWordCaps;
        },
      },
    ],
    "sync.done": [
      {
        async load() {
          const {
            reportSyncedAgentChecks,
          } = await import("#tools/metalbrain/operations/reportSyncedAgentChecks.ts");

          return reportSyncedAgentChecks;
        },
      },
      {
        async load() {
          const {
            reportMissingExtensionRules,
          } = await import("#tools/metalbrain/operations/reportMissingExtensionRules.ts");

          return reportMissingExtensionRules;
        },
      },
      {
        async load() {
          const {
            reportMissingCompass,
          } = await import("#tools/metalbrain/operations/reportMissingCompass.ts");

          return reportMissingCompass;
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
    }
  }
}
