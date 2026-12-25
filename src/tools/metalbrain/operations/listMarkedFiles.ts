import type { ProjectSource } from "#metalbrain/commands";
import type { Files } from "#types";

/**
 * The project's files whose `@reference` markers sync reads: its instruction
 * files and its own snippets.
 */
export async function listMarkedFiles({
  filesystem,
  loadAgents,
}: Pick<ProjectSource, "filesystem" | "loadAgents">): Promise<Files> {
  const { instructionFiles, snippetsDir } = await loadAgents();

  return filesystem.glob([
    ...instructionFiles,
    ...(snippetsDir === undefined ? [] : [`${snippetsDir}/**/*.md`]),
  ]);
}
