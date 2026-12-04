import { findRecord } from "#metalbrain/records/operations/findRecord.ts";
import { writeRecordDocument } from "#metalbrain/records/operations/writeRecordDocument.ts";
import { writeRecordIndex } from "#metalbrain/records/operations/writeRecordIndex.ts";
import { sortRecordEntryNode } from "#metalbrain/records/utils/sortRecordEntryNode.ts";
import { toRecordValue } from "#metalbrain/records/utils/toRecordValue.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordChanges } from "#metalbrain/records/types/RecordChanges.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";
import type { RecordWriteOptions } from "#metalbrain/records/types/RecordWriteOptions.ts";

/**
 * Stages the `kind` entry `id` with its fields changed, its ID, `created`,
 * taps and other fields kept as written, its keys in the kind's order, then
 * regenerates the kind's index.
 *
 * @returns The entry's current ID.
 * @throws {Error} When the update changes nothing, `unset` names a field the
 * kind lacks, a required one or one `values` gives, `findRecord` finds no entry
 * `id`, or the entry would break the kind's schema, staging nothing.
 */
export async function updateRecord<Kind extends RecordKind>(
  filesystem: Filesystem,
  kind: Kind,
  id: string,
  {
    values,
    unset,
  }: {
    /**
     * Fields to replace, each written as `addRecord` writes it.
     */
    values: RecordChanges<Kind["fields"]>;
    /**
     * Optional fields to remove.
     */
    unset: readonly string[];
  },
  { wordCap }: RecordWriteOptions,
): Promise<string> {
  const fields: Readonly<
    Record<string, string | readonly string[] | undefined>
  > = values;

  const replaced = Object.entries(kind.fields).flatMap(([key, { type }]) => {
    const value = toRecordValue(type, fields[key]);

    return value === undefined ? [] : [[key, value] as const];
  });

  if (replaced.length === 0 && unset.length === 0) {
    throw new Error(
      `Nothing to update in the ${kind.name} entry ${id}: give a field to replace or unset`,
    );
  }

  for (const key of unset) {
    const type = kind.fields[key]?.type;

    if (type === undefined || type === "text") {
      throw new Error(
        `Cannot unset "${key}" of a ${kind.name} entry: expected one of ${Object.keys(
          kind.fields,
        )
          .filter((field) => kind.fields[field]?.type !== "text")
          .join(", ")}`,
      );
    }

    if (fields[key] !== undefined) {
      throw new Error(
        `Cannot both replace and unset "${key}" of the ${kind.name} entry ${id}`,
      );
    }
  }

  const found = await findRecord(filesystem, kind, id);

  const { document, node } = found;

  for (const [key, value] of replaced) {
    node.set(key, document.createNode(value));
  }

  for (const key of unset) {
    node.delete(key);
  }

  sortRecordEntryNode(kind, node);

  await writeRecordDocument(filesystem, kind, found, { id: found.id, wordCap });

  await writeRecordIndex(filesystem, kind);

  return found.id;
}
