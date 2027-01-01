import { metalbrain } from "#constants";
import {
  agentChecksTarget,
  agentsTarget,
  recordsStep,
} from "#tools/metalbrain/integration/constants";
import type { Extension, FileLocation } from "#project/config";
import type { PackPluginFactory } from "#tools/eslint";

/**
 * Owns the files metalbrain's package writes, syncs and checks agent files with
 * it, and contributes its lint plugin and the gate step checking agent records.
 */
export default {
  name: "@auaust/metalbrain/package",
  when: {
    installed: metalbrain,
  },
  owns: {
    files: {
      "agents.stats": {
        title: "Agent stats",
        committed: false,
        async locate(config): Promise<FileLocation> {
          const {
            locateMetalbrainFile,
          } = await import("#tools/metalbrain/integration/operations/locateMetalbrainFile.ts");

          return locateMetalbrainFile(config.context.root, "agent-stats");
        },
      },
      "state.wordCaps": {
        title: "Word caps",
        async locate(config): Promise<FileLocation> {
          const {
            locateMetalbrainFile,
          } = await import("#tools/metalbrain/integration/operations/locateMetalbrainFile.ts");

          return locateMetalbrainFile(config.context.root, "word-caps");
        },
      },
      "state.github": {
        title: "GitHub snapshot",
        generated: true,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateGithubSnapshot,
          } = await import("#tools/metalbrain/integration/operations/locateGithubSnapshot.ts");

          return locateGithubSnapshot(config.context.root);
        },
      },
      "agents.logs": {
        title: "Agent records",
        appendOnly: true,
        formatted: false,
        linted: false,
        readBy: [recordsStep],
        async locate(config): Promise<FileLocation> {
          const {
            locateRecords,
          } = await import("#tools/metalbrain/integration/operations/locateRecords.ts");

          return locateRecords(config.context.root);
        },
      },
      "agents.generatedRules": {
        title: "Agent rules",
        generated: true,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateGeneratedRules,
          } = await import("#tools/metalbrain/integration/operations/locateGeneratedRules.ts");

          return locateGeneratedRules(config);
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
          } = await import("#tools/metalbrain/integration/adapters/createLintPlugin.ts");

          return createLintPlugin;
        },
      },
    ],
    "gate.steps": [
      {
        name: recordsStep,
        stage: "checks",
        audience: "agents",
        async load() {
          const {
            runRecordsCheck,
          } = await import("#tools/metalbrain/integration/operations/runRecordsCheck.ts");

          return runRecordsCheck;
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
          } = await import("#tools/metalbrain/integration/setup/syncAgents.ts");

          return syncAgents;
        },
      },
      {
        name: agentChecksTarget,
        stage: "check",
        reads: ["agents.instructions"],
        async load() {
          const {
            checkAgentFiles,
          } = await import("#tools/metalbrain/integration/operations/checkAgentFiles.ts");

          return checkAgentFiles;
        },
      },
    ],
    "sync.done": [
      {
        async load() {
          const {
            reportSyncedAgentFiles,
          } = await import("#tools/metalbrain/integration/operations/reportSyncedAgentFiles.ts");

          return reportSyncedAgentFiles;
        },
      },
    ],
  },
} satisfies Extension;
