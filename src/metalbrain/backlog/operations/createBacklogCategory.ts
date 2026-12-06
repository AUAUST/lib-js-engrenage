import { backlog } from "#metalbrain/backlog/constants";
import { createRecordGroup } from "#metalbrain/records";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

/**
 * Stages the backlog category `name` with `purpose` and no entries, as
 * `createRecordGroup` does.
 *
 * @throws {Error} When `createRecordGroup` refuses it.
 */
export async function createBacklogCategory(
  filesystem: Filesystem,
  name: string,
  purpose: string,
): Promise<File> {
  return createRecordGroup(filesystem, backlog, name, purpose);
}
