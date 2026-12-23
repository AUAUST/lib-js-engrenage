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
  when: {
    config: "github.planning",
  },
  owns: {
    files: {
      "state.github": {
        title: "GitHub snapshot",
        generated: true,
        async locate(): Promise<FileLocation> {
          const {
            locateSnapshotResource,
          } = await import("#tools/metalbrain/planning/operations/locateSnapshotResource.ts");

          return locateSnapshotResource();
        },
      },
    },
  },
  contributes: {
    "agents.instructions": planningInstructions,
    "agents.fillers": [
      {
        name: planningSheetRule,
        async load() {
          const {
            loadPlanningSheet,
          } = await import("#tools/metalbrain/planning/operations/loadPlanningSheet.ts");

          return loadPlanningSheet;
        },
      },
    ],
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
