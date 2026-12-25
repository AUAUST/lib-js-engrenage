import {
  planningInstructions,
  planningSheetRule,
} from "#tools/metalbrain/planning/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the GitHub snapshot, generates the planning sheet rule and contributes
 * planning's instructions while `github.planning` is `true`.
 */
export default {
  name: "@auaust/metalbrain/planning",
  // @debt a `planning` stated in `.config/metalbrain.ts` never reaches this activation, which keeps engrenage's default
  when: {
    config: "github.planning",
  },
  owns: {
    files: {
      "state.github": {
        title: "GitHub snapshot",
        generated: true,
        async locate(config): Promise<FileLocation> {
          const {
            locateSnapshotResource,
          } = await import("#tools/metalbrain/planning/operations/locateSnapshotResource.ts");

          return locateSnapshotResource(config.context.root);
        },
      },
    },
  },
  contributes: {
    "agents.instructions": planningInstructions,
    "agents.rules": [
      {
        name: planningSheetRule,
        async load() {
          const {
            loadPlanningSheetRules,
          } = await import("#tools/metalbrain/planning/operations/loadPlanningSheetRules.ts");

          return loadPlanningSheetRules;
        },
      },
    ],
  },
} satisfies Extension;
