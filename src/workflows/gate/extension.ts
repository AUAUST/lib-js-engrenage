import { gateCache, gateStepEntry } from "#workflows/gate/constants.ts";
import type { Extension, FileLocation } from "#project/config/index.ts";
import type { GateStage } from "#project/gate/index.ts";

/**
 * Owns the gate's uncommitted cache directory and the `gate.steps` slot.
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
} satisfies Extension;
