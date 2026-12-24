import { lefthookFile } from "#tools/lefthook/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the lefthook file, `.config/lefthook.yml` unless the project keeps it at
 * its root, and syncs it.
 */
export default {
  name: "tools/lefthook",
  owns: {
    files: {
      "lefthook.yml": {
        title: "Lefthook",
        async locate(config): Promise<FileLocation> {
          const {
            findLefthookFile,
          } = await import("#tools/lefthook/operations/findLefthookFile.ts");

          const file = await findLefthookFile(config.context.filesystem);

          return { file: file ?? lefthookFile };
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
