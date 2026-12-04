import { listReferenceFiles } from "#metalbrain/instructions/index.ts";
import { hasPreferredAgents } from "#metalbrain/runtimes/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

/**
 * The files the `reference` directive fills: none unless `agents.preferred`
 * names an agent.
 */
export async function listAgentReferenceFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return [];
  }

  return listReferenceFiles({
    filesystem: config.context.filesystem,
    instructionFiles: agents.instructionFiles,
  });
}
