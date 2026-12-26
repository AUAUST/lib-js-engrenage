import {
  agentsTarget,
  metalbrain,
  recordFiles,
  statsDirectory,
  wordCapsFile,
} from "#tools/metalbrain/integration/constants";
import type { AgentFileCheck } from "#metalbrain/commands";
import type { Extension, FileLocation } from "#project/config";
import type { SyncTarget } from "#project/sync";
import type { PackPluginFactory } from "#tools/eslint";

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
      } = await import("#tools/metalbrain/integration/adapters/createAgentFileCheck.ts");

      return createAgentFileCheck(name);
    },
  };
}

/**
 * Owns the files metalbrain's package writes, syncs and checks agent files with
 * it, and contributes its lint plugin.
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
      "state.github": {
        title: "GitHub snapshot",
        generated: true,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateGithubSnapshotFile,
          } = await import("#tools/metalbrain/integration/operations/locateGithubSnapshotFile.ts");

          return locateGithubSnapshotFile(config.context.root);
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
          } = await import("#tools/metalbrain/integration/operations/reportSyncedAgentFiles.ts");

          return reportSyncedAgentFiles;
        },
      },
    ],
  },
} satisfies Extension;
