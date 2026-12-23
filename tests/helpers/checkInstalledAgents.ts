import type { ExecutableAnswer } from "@auaust/extendo/executables";

import { checkAgents } from "#metalbrain/runtimes/operations/checkAgents.ts";
import { withClaudeVersion } from "#tests/helpers/withClaudeVersion.ts";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import { loadInstructionFormatter } from "#tools/metalbrain/operations/loadInstructionFormatter.ts";
import type { LoadedConfig } from "#project/config";

/**
 * What `checkAgents` finds in the project of `config`, with `answer` in place
 * of the Claude Code client.
 */
export async function checkInstalledAgents(
  config: LoadedConfig,
  answer?: ExecutableAnswer,
) {
  const inputs = await loadAgentInputs(config);

  const format = await loadInstructionFormatter(config);

  return withClaudeVersion(() => checkAgents({ ...inputs, format }), answer);
}
