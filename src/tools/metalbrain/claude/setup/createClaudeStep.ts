import { includes } from "@auaust/toolkit/array";

import { claudeFile } from "#tools/metalbrain/claude/constants";
import { agentsFile } from "#tools/metalbrain/constants";
import type { Step } from "#project/steps";

export function createClaudeStep(): Step {
  return {
    name: claudeFile,
    message: `Create ${claudeFile} pointing Claude Code to ${agentsFile}?`,
    async isMissing({ filesystem, getAgents }) {
      return (
        includes(getAgents(), "claude") === true &&
        !(await filesystem.exists(claudeFile)) &&
        (await filesystem.exists(agentsFile))
      );
    },
    async plan({ filesystem }) {
      await filesystem.write(claudeFile, `@${agentsFile}\n`);
    },
  };
}
