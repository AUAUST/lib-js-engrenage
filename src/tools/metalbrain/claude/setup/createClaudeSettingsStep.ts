import {
  claudeFile,
  claudeHooks,
  claudeSettingsFile,
} from "#metalbrain/claude/constants";
import { writeAgentFiles } from "#metalbrain/commands";
import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
import type { HookDefinition } from "#metalbrain/claude";
import type { Step } from "#project/steps";

/**
 * Init step creating `.claude/settings.json` with engrenage's hooks, offered
 * when `claude` is a preferred agent, `CLAUDE.md` exists, the settings file does
 * not and `claudeSettings` is not `false`.
 */
// @debt the prompt lists raw hook matchers, `*` included, instead of naming what the hooks check
export function createClaudeSettingsStep(): Step {
  return {
    name: claudeSettingsFile,
    message: `Check ${claudeHooks
      .map(({ matcher }: HookDefinition) => matcher)
      .join(", ")} commands with a Claude Code hook?`,
    async isMissing(context) {
      const { filesystem } = context;

      const source = await loadStepSource(context);

      const agents = await source.loadAgents();

      return (
        agents.preferred?.includes("claude") === true &&
        agents.claudeSettings !== false &&
        (await filesystem.exists(claudeFile)) &&
        !(await filesystem.exists(claudeSettingsFile))
      );
    },
    async plan(context) {
      await writeAgentFiles(await loadStepSource(context), {
        parts: ["settings"],
        settings: true,
      });
    },
  };
}
