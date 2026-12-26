import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps what its hooks measure of the agents.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateAgentStats(root: Directory): Promise<FileLocation> {
  const { statsDirectory } = await loadMetalbrain(root, "hooks/constants");

  return { directory: statsDirectory };
}
