import { metalbrain } from "#constants";
import {
  claudeFile,
  claudeSettingsFile,
  claudeTarget,
} from "#tools/metalbrain/claude/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns `CLAUDE.md` and `.claude/settings.json`, and syncs Claude's settings
 * with metalbrain's package.
 */
export default {
  name: "@auaust/metalbrain/claude",
  when: {
    installed: metalbrain,
  },
  owns: {
    files: {
      "CLAUDE.md": {
        title: "Claude",
        locate(): FileLocation {
          return { file: claudeFile };
        },
      },
      "claude.settings": {
        title: "Claude",
        locate(): FileLocation {
          return { file: claudeSettingsFile };
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: claudeTarget,
        stage: "write",
        flags: {
          settings: "create .claude/settings.json when it is missing",
        },
        async load() {
          const {
            syncClaudeSettings,
          } = await import("#tools/metalbrain/claude/setup/syncClaudeSettings.ts");

          return syncClaudeSettings;
        },
      },
    ],
  },
} satisfies Extension;
