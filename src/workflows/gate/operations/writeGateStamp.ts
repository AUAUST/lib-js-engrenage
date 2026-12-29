import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import type { File } from "#types";
import type { GateStamp } from "#workflows/gate/types";

const stampLimit = 20;

/**
 * Writes `stamp` into `file` after the `earlier` ones, dropping the oldest
 * past the limit.
 */
export async function writeGateStamp(
  file: File,
  earlier: readonly GateStamp[],
  stamp: GateStamp,
) {
  await mkdir(dirname(file), { recursive: true });

  const stamps = [...earlier, stamp].slice(-stampLimit);

  await writeFile(file, `${JSON.stringify(stamps, undefined, 2)}\n`);
}
