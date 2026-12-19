import { defined } from "@auaust/toolkit/object";

import { findRecord } from "#metalbrain/records/operations/findRecord.ts";
import { writeRecordDocument } from "#metalbrain/records/operations/writeRecordDocument.ts";
import { appendRecordTaps } from "#metalbrain/records/utils/appendRecordTaps.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { RecordKind, RecordWriteOptions } from "#metalbrain/records/types";

/**
 * Stages a tap at `at`, with `note` when given, on the `kind` entry `id`, appended
 * to its group file's `taps` list.
 *
 * @returns The entry's current ID.
 * @throws {Error} When the kind takes no taps, `findRecord` finds no entry `id`,
 * or the group would break the kind's schema, staging nothing.
 */
export async function tapRecord(
  filesystem: Filesystem,
  kind: RecordKind,
  id: string,
  { at, note, ...options }: { at: string; note?: string } & RecordWriteOptions,
): Promise<string> {
  if (kind.taps !== true) {
    throw new Error(`The ${kind.name} records take no taps`);
  }

  const found = await findRecord(filesystem, kind, id);

  appendRecordTaps(found, [
    defined({
      id: found.id,
      at,
      note,
    }),
  ]);

  await writeRecordDocument(filesystem, kind, found, {
    id: found.id,
    note,
    ...options,
  });

  return found.id;
}
