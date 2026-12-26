import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps the agents' records.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateRecordFiles(
  root: Directory,
): Promise<FileLocation> {
  const { recordFiles } = await loadMetalbrain(root, "kinds/constants");

  return { globs: recordFiles };
}
