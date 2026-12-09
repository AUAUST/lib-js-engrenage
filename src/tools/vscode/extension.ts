import {
  extensionsFile,
  integrationEntry,
  settingsFile,
} from "#tools/vscode/constants";
import type { Extension, FileLocation } from "#project/config";
import type { IntegrationEntry } from "#tools/vscode/ports";

/**
 * Owns `.vscode/settings.json`, `.vscode/extensions.json`, the `vscode` config
 * key and the `vscode.integrations` slot, each entry an {@link IntegrationEntry},
 * and syncs both files from the integrations that apply.
 */
export default {
  name: "tools/vscode",
  owns: {
    slots: {
      "vscode.integrations": { entry: integrationEntry },
    },
    files: {
      "vscode.settings": {
        title: "VS Code",
        locate(): FileLocation {
          return { file: settingsFile };
        },
      },
      "vscode.extensions": {
        title: "VS Code",
        locate(): FileLocation {
          return { file: extensionsFile };
        },
      },
    },
    keys: {
      vscode: {
        scope: "project",
        input: "vscode",
        async load() {
          const {
            vscodeSection,
          } = await import("#tools/vscode/config/sections/vscodeSection.ts");

          return vscodeSection;
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: "vscode",
        stage: "write",
        flags: {
          settings: "create .vscode/settings.json when it is missing",
          extensions: "create .vscode/extensions.json when it is missing",
        },
        async load() {
          const {
            syncVscodeFiles,
          } = await import("#tools/vscode/setup/syncVscodeFiles.ts");

          return syncVscodeFiles;
        },
      },
    ],
  },
} satisfies Extension;
