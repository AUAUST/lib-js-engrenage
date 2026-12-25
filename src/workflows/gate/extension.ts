import { gateCache, gateStepEntry } from "#workflows/gate/constants";
import type { Extension, FileLocation } from "#project/config";
import type { GateStage } from "#project/gate";

/**
 * Owns the gate's uncommitted cache directory and the `gate.steps` slot, and
 * keeps agents from stopping on a tree failing the worktree gate.
 */
export default {
  name: "workflows/gate",
  owns: {
    files: {
      "cache.gate": {
        title: "Cache",
        committed: false,
        async locate(config): Promise<FileLocation> {
          const cache = await config.resolve("cache");

          return { directory: cache.for(gateCache) };
        },
      },
    },
    slots: {
      "gate.steps": {
        stages: [
          "generate",
          "fixes",
          "checks",
          "commands",
          "warnings",
        ] satisfies readonly GateStage[],
        entry: gateStepEntry,
      },
    },
  },
  contributes: {
    "agents.stopChecks": [
      {
        name: "gate",
        async load() {
          const {
            checkAgentStop,
          } = await import("#workflows/gate/operations/checkAgentStop.ts");

          return checkAgentStop;
        },
      },
    ],
    "package.scripts": [
      {
        script: "ci:check",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage gate --all");
        },
      },
    ],
  },
} satisfies Extension;
