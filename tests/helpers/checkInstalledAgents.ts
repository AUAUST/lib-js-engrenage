import type { ExecutableAnswer } from "@auaust/extendo/executables";

import { checkProjectAgents } from "#metalbrain/commands";
import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { LoadedConfig } from "#project/config";

/**
 * What `checkProjectAgents` finds in the project of `config`, with `answer` in
 * place of the Claude Code client.
 */
export async function checkInstalledAgents(
  config: LoadedConfig,
  answer?: ExecutableAnswer,
) {
  return withClaudeVersion(() => {
    return checkProjectAgents(createProjectSource(config));
  }, answer);
}
