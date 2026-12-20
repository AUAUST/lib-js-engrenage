import { readTextFile } from "#foundation/filesystem";
import { parseAgentRun } from "#metalbrain/runtimes/utils/parseAgentRun.ts";
import type { AgentRun } from "#metalbrain/runtimes/types";
import type { File } from "#types";

/**
 * Reads the run file at `path`, `undefined` when it is missing.
 *
 * @throws {Error} When it is no run file.
 */
export async function readAgentRun(path: File): Promise<AgentRun | undefined> {
  const content = await readTextFile(path);

  return content === undefined ? undefined : parseAgentRun(content, path);
}
