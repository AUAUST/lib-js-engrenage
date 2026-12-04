import {
  claudeFile,
  claudeHooks,
  claudeSettingsFile,
} from "#metalbrain/runtimes/constants.ts";
import { syncClaudeSettings } from "#tools/metalbrain/claude/setup/syncClaudeSettings.ts";
import type { HookDefinition } from "#metalbrain/runtimes/index.ts";
import type { Step } from "#project/steps/index.ts";

/**
 * Init step creating `.claude/settings.json` with engrenage's hooks, offered
 * when `claude` is a preferred agent, `CLAUDE.md` exists, the settings file does
 * not and `agents.claudeSettings` is not `false`.
 */
// @debt the prompt lists raw hook matchers, `*` included, instead of naming what the hooks check
export function createClaudeSettingsStep(): Step {
  return {
    name: claudeSettingsFile,
    message: `Check ${claudeHooks
      .map(({ matcher }: HookDefinition) => matcher)
      .join(", ")} commands with a Claude Code hook?`,
    async isMissing({ resolve, filesystem }) {
      const agents = await resolve("agents");

      return (
        agents.preferred?.includes("claude") === true &&
        agents.claudeSettings !== false &&
        (await filesystem.exists(claudeFile)) &&
        !(await filesystem.exists(claudeSettingsFile))
      );
    },
    async plan(context) {
      await syncClaudeSettings(context, {
        settings: true,
      });
    },
  };
}
