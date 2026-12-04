import { createRecordId } from "#metalbrain/records/operations/createRecordId.ts";
import { listRecordIds } from "#metalbrain/records/operations/listRecordIds.ts";
import { readRecordDocument } from "#metalbrain/records/operations/readRecordDocument.ts";
import { writeRecordDocument } from "#metalbrain/records/operations/writeRecordDocument.ts";
import { writeRecordIndex } from "#metalbrain/records/operations/writeRecordIndex.ts";
import { appendRecordEntry } from "#metalbrain/records/utils/appendRecordEntry.ts";
import { formatRecordTime } from "#metalbrain/records/utils/formatRecordTime.ts";
import { toRecordValue } from "#metalbrain/records/utils/toRecordValue.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";
import type { RecordValues } from "#metalbrain/records/types/RecordValues.ts";
import type { RecordWriteOptions } from "#metalbrain/records/types/RecordWriteOptions.ts";

/**
 * Stages a new entry at the end of the `kind` group file `<group>.yml`, then
 * regenerates the kind's index: a free ID of the kind, the current time as its
 * `created`, then each field in the kind's order, a one-item detail as text.
 *
 * @returns The new entry's ID.
 * @throws {Error} When the group is missing or unparsable, or the entry or its
 * group would break the kind's schema.
 */
export async function addRecord<Kind extends RecordKind>(
  filesystem: Filesystem,
  kind: Kind,
  group: string,
  values: RecordValues<Kind["fields"]>,
  { wordCap }: RecordWriteOptions,
): Promise<string> {
  const record = await readRecordDocument(filesystem, kind, group);

  const id = createRecordId(kind, await listRecordIds(filesystem, kind));

  const fields: Readonly<
    Record<string, string | readonly string[] | undefined>
  > = values;

  appendRecordEntry(kind, record, {
    id,
    created: formatRecordTime(new Date()),
    ...Object.fromEntries(
      Object.entries(kind.fields).map(([key, { type }]) => {
        return [key, toRecordValue(type, fields[key])];
      }),
    ),
  });

  await writeRecordDocument(filesystem, kind, record, { id, wordCap });

  await writeRecordIndex(filesystem, kind);

  return id;
}
