import { includes } from "@auaust/toolkit/array";

import { loadStepSource } from "#tools/metalbrain/adapters/loadStepSource.ts";
import {
  claudeFile,
  claudeSettingsFile,
} from "#tools/metalbrain/claude/constants";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { Step } from "#project/steps";

/**
 * Init step creating `.claude/settings.json` with metalbrain's hooks, offered
 * when `claude` is a preferred agent, `CLAUDE.md` exists, the settings file does
 * not and `claudeSettings` is not `false`.
 */
export function createClaudeSettingsStep(): Step {
  return {
    name: claudeSettingsFile,
    message: `Create ${claudeSettingsFile} with metalbrain's Claude Code hooks?`,
    async isMissing(context) {
      if (!(await declaresMetalbrain(context.context.root))) {
        return false;
      }

      const { filesystem } = context;

      const source = await loadStepSource(context);

      const agents = await source.loadAgents();

      return (
        includes(agents.preferred, "claude") === true &&
        agents.claudeSettings !== false &&
        (await filesystem.exists(claudeFile)) &&
        !(await filesystem.exists(claudeSettingsFile))
      );
    },
    async plan(context) {
      const {
        writeAgentFiles,
      } = await loadMetalbrain(context.context.root, "commands");

      await writeAgentFiles(await loadStepSource(context), {
        parts: ["settings"],
        settings: true,
      });
    },
  };
}
