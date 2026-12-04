import { array, object, picklist, string, type GenericSchema } from "valibot";

import { readTextFile } from "#foundation/filesystem/index.ts";
import { parseJson } from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import type { File } from "#types/File.ts";
import type { GateStamp } from "#workflows/gate/types/GateStamp.ts";

// @debt the stamp shape is written twice, as `GateStamp` and as this schema, which the annotation checks only loosely against it
const stampsSchema: GenericSchema<unknown, GateStamp[]> = array(
  object({
    mode: picklist(["staged", "worktree"]),
    identity: object({
      head: string(),
      committable: string(),
      checked: string(),
    }),
    warnings: array(object({ step: string(), output: string() })),
  }),
);

/**
 * The stamps `file` holds, oldest first; none when it does not exist.
 *
 * @throws {Error} `file` holds anything but stamps.
 */
export async function readGateStamps(file: File): Promise<GateStamp[]> {
  const content = await readTextFile(file);

  return content === undefined
    ? []
    : validate(stampsSchema, parseJson(content, file), file);
}
