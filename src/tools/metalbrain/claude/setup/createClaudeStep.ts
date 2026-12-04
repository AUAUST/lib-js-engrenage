import { agentsFile } from "#metalbrain/instructions/constants.ts";
import { claudeFile } from "#metalbrain/runtimes/constants.ts";
import type { Step } from "#project/steps/index.ts";

export function createClaudeStep(): Step {
  return {
    name: claudeFile,
    message: `Create ${claudeFile} pointing Claude Code to ${agentsFile}?`,
    async isMissing({ filesystem, getAgents }) {
      return (
        getAgents()?.includes("claude") === true &&
        !(await filesystem.exists(claudeFile)) &&
        (await filesystem.exists(agentsFile))
      );
    },
    async plan({ filesystem }) {
      await filesystem.write(claudeFile, `@${agentsFile}\n`);
    },
  };
}
