import { findRecord } from "#metalbrain/records/operations/findRecord.ts";
import { readRecordDocument } from "#metalbrain/records/operations/readRecordDocument.ts";
import { removeRecordEntry } from "#metalbrain/records/operations/removeRecordEntry.ts";
import { writeRecordDocument } from "#metalbrain/records/operations/writeRecordDocument.ts";
import { writeRecordIndex } from "#metalbrain/records/operations/writeRecordIndex.ts";
import { appendRecordEntry } from "#metalbrain/records/utils/appendRecordEntry.ts";
import { appendRecordTaps } from "#metalbrain/records/utils/appendRecordTaps.ts";
import { removeRecordTaps } from "#metalbrain/records/utils/removeRecordTaps.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { GroupedRecordKind } from "#metalbrain/records/types/GroupedRecordKind.ts";
import type { RecordWriteOptions } from "#metalbrain/records/types/RecordWriteOptions.ts";

/**
 * Stages the `kind` entry `id`, its ID, `created` and taps kept, at the end
 * of the group file `<group>.yml`, then its removal from its current group as
 * `closeRecord` does, then regenerates the kind's index.
 *
 * @returns The entry's current ID and former group, and whether moving it
 * removed that group.
 * @throws {Error} When `findRecord` finds no entry `id`, the entry already
 * belongs to `group`, `group` is missing, or the entry would break the kind's
 * schema there, staging nothing.
 */
export async function moveRecord(
  filesystem: Filesystem,
  kind: GroupedRecordKind,
  id: string,
  group: string,
  { wordCap }: RecordWriteOptions,
): Promise<{ id: string; group: string; removed: boolean }> {
  const found = await findRecord(filesystem, kind, id);

  if (found.group === group) {
    throw new Error(
      `The ${kind.name} entry ${found.id} already belongs to ${group}`,
    );
  }

  const target = await readRecordDocument(filesystem, kind, group);

  appendRecordEntry(kind, target, found.entry);

  appendRecordTaps(target, removeRecordTaps(found, found.id));

  await writeRecordDocument(filesystem, kind, target, {
    id: found.id,
    wordCap,
  });

  const removed = await removeRecordEntry(filesystem, found);

  await writeRecordIndex(filesystem, kind);

  return {
    id: found.id,
    group: found.group,
    removed,
  };
}
