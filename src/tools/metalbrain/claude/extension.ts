import {
  claudeFile,
  claudeRuntime,
  claudeSettingsFile,
  claudeTarget,
} from "#tools/metalbrain/claude/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Registers the `claude` agent runtime with its frontmatter, the files it loads
 * and its headless dispatcher, owns `CLAUDE.md` and `.claude/settings.json`, and
 * syncs Claude's settings.
 */
export default {
  name: "@auaust/metalbrain/claude",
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
    "agents.runtimes": [
      {
        ...claudeRuntime,
        frontmatter: {
          async load() {
            const {
              claudeParts,
            } = await import("#tools/metalbrain/claude/adapters/claudeParts.ts");

            return claudeParts.frontmatter;
          },
        },
        files: {
          async load() {
            const {
              claudeParts,
            } = await import("#tools/metalbrain/claude/adapters/claudeParts.ts");

            return claudeParts.files;
          },
        },
        settings: {
          async load() {
            const {
              claudeParts,
            } = await import("#tools/metalbrain/claude/adapters/claudeParts.ts");

            return claudeParts.settings;
          },
        },
        dispatcher: {
          async load() {
            const {
              claudeParts,
            } = await import("#tools/metalbrain/claude/adapters/claudeParts.ts");

            return claudeParts.dispatcher;
          },
        },
      },
    ],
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

declare global {
  namespace Metalbrain {
    interface AgentRuntimes {
      claude: true;
    }
  }
}
