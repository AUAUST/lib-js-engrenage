import { awaitAll } from "@auaust/toolkit/async";

import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps each role's cap on the project's own words it always
 * loads, which sync lowers as roles shrink.
 *
 * @throws {Error} The declared package is not installed.
 */
export async function locateWordCaps(root: Directory): Promise<FileLocation> {
  const [{ wordCapsFileName }, { metalbrainStateDirectory }] = await awaitAll([
    loadMetalbrain(root, "instructions/constants"),
    loadMetalbrain(root, "workspace/constants"),
  ]);

  return { file: `${metalbrainStateDirectory}/${wordCapsFileName}` };
}
