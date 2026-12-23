import { planningSheetRule } from "#tools/github/issues/planning/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the GitHub snapshot and generates the planning sheet rule while
 * `github.planning` is `true`.
 */
export default {
  name: "tools/github/issues/planning",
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
          } = await import("#tools/github/issues/planning/operations/locateSnapshotResource.ts");

          return locateSnapshotResource();
        },
      },
    },
  },
  contributes: {
    "agents.fillers": [
      {
        name: planningSheetRule,
        async load() {
          const {
            loadPlanningSheet,
          } = await import("#tools/github/issues/planning/operations/loadPlanningSheet.ts");

          return loadPlanningSheet;
        },
      },
    ],
    "agents.rules": [
      {
        name: planningSheetRule,
        async load() {
          const {
            generatePlanningSheetRules,
          } = await import("#tools/github/issues/planning/operations/generatePlanningSheetRules.ts");

          return generatePlanningSheetRules;
        },
      },
    ],
  },
} satisfies Extension;
