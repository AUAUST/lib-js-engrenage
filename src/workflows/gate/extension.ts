import {
  gateCache,
  gateStages,
  gateStepEntry,
} from "#workflows/gate/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the gate's uncommitted cache directory and the `gate.steps` slot, and
 * keeps agents from stopping over faults in the files they changed.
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
        stages: gateStages,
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
