import { filter, flatMap } from "@auaust/toolkit/array";

import { toFileLocation } from "#tools/metalbrain/integration/utils/toFileLocation.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { FileLocation } from "#project/config";
import type { Directory } from "#types";

/**
 * Where metalbrain keeps the files only its check of records reads.
 *
 * @throws {Error} The declared package is not installed or tells of none.
 */
export async function locateRecords(root: Directory): Promise<FileLocation> {
  const { listFiles } = await loadMetalbrain(root, ["listFiles"]);

  const globs = flatMap(
    filter(await listFiles(), ({ recordsCheckOnly }) => recordsCheckOnly),
    (file) => file.globs,
  );

  if (globs.length === 0) {
    throw new Error(
      `The metalbrain package installed in ${root} tells of no file only its check of records reads: update it`,
    );
  }

  return toFileLocation(globs);
}
