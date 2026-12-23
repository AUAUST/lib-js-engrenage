import type { ExecutableAnswer } from "@auaust/extendo/executables";

import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { checkProjectAgents } from "#tools/metalbrain/operations/checkProjectAgents.ts";
import type { LoadedConfig } from "#project/config";

/**
 * What `checkProjectAgents` finds in the project of `config`, with `answer` in
 * place of the Claude Code client.
 */
export async function checkInstalledAgents(
  config: LoadedConfig,
  answer?: ExecutableAnswer,
) {
  return withClaudeVersion(() => checkProjectAgents(config), answer);
}
