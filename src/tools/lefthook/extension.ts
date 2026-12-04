import { lefthookFile } from "#tools/lefthook/constants.ts";
import type { Extension, FileLocation } from "#project/config/index.ts";

/**
 * Owns `lefthook.yml` and syncs it.
 */
export default {
  name: "tools/lefthook",
  owns: {
    files: {
      "lefthook.yml": {
        title: "Lefthook",
        locate(): FileLocation {
          return { file: lefthookFile };
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: "lefthook",
        stage: "write",
        async load() {
          const {
            syncLefthookConfig,
          } = await import("#tools/lefthook/setup/syncLefthookConfig.ts");

          return syncLefthookConfig;
        },
      },
    ],
  },
} satisfies Extension;
