import {
  syncDoneEntry,
  syncRecordFile,
  syncStages,
  syncTargetEntry,
} from "#project/sync/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the `sync.targets` slot, ordered by stage then by the files and parts
 * its targets read and produce, and the `sync.done` hook, emitted once every
 * selected target ran and their staged changes are formatted, and the committed
 * record of the keys sync targets generated; its `blocks` target fills every
 * directive's blocks.
 */
export default {
  name: "project/sync",
  owns: {
    slots: {
      "sync.targets": {
        stages: syncStages,
        edges: { kinds: ["files", "parts"] },
        entry: syncTargetEntry,
      },
      "sync.done": {
        kind: "hook",
        entry: syncDoneEntry,
      },
    },
    files: {
      "state.sync": {
        title: "Sync record",
        generated: true,
        locate(): FileLocation {
          return { file: syncRecordFile };
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: "blocks",
        stage: "fill",
        async load() {
          const {
            syncDirectiveBlocks,
          } = await import("#project/sync/setup/syncDirectiveBlocks.ts");

          return syncDirectiveBlocks;
        },
      },
    ],
  },
} satisfies Extension;
