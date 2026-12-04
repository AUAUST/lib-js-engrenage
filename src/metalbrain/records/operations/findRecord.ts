import { parse, record, string, unknown } from "valibot";
import { isMap } from "yaml";

import { readRecordDocument } from "#metalbrain/records/operations/readRecordDocument.ts";
import { readRecordIndex } from "#metalbrain/records/operations/readRecordIndex.ts";
import { resolveRecordId } from "#metalbrain/records/operations/resolveRecordId.ts";
import { parseRecordId } from "#metalbrain/records/utils/parseRecordId.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

const entrySchema = record(string(), unknown());

async function findGroup(
  filesystem: Filesystem,
  kind: RecordKind,
  id: string,
): Promise<string | undefined> {
  const { location } = kind;

  if (!("directory" in location)) {
    return kind.name;
  }

  const index = await readRecordIndex(filesystem, { ...kind, location });

  const [group] = (
    Object.entries(index).find(([, { entries }]) => entries.includes(id)) ?? []
  );

  return group;
}

/**
 * The `kind` entry `given` names, a former ID resolved as `resolveRecordId`
 * does, found through the kind's index or in its one file: its current ID, its
 * group file as an editable document, its position in `entries`, its node, and
 * the entry as the file holds it.
 *
 * @throws {Error} When the resolved ID is not one of `kind`'s, the index or the
 * kind's one file lists no such entry, or its group file lacks it.
 */
export async function findRecord(
  filesystem: Filesystem,
  kind: RecordKind,
  given: string,
) {
  const id = await resolveRecordId(filesystem, given, kind.namespace);

  if (parseRecordId(id)?.namespace !== kind.namespace) {
    throw new Error(
      `"${id}": expected a ${kind.name} entry ID as ${kind.namespace}-xxxxxx, 6 hex characters`,
    );
  }

  const missing = `No open ${kind.name} entry ${id}: closed, or never recorded here; find open entries with \`pnpm metalbrain ${kind.name} search <keyword>\``;

  const group = await findGroup(filesystem, kind, id);

  if (group === undefined) {
    throw new Error(missing);
  }

  const document = await readRecordDocument(filesystem, kind, group);

  const position = document.entries.items.findIndex((item) => {
    return isMap(item) && item.get("id") === id;
  });

  const node = document.entries.items[position];

  if (!isMap(node)) {
    throw new Error(
      "directory" in kind.location
        ? `${document.file}: the ${kind.name} index lists the entry ${id}, the file lacks it`
        : missing,
    );
  }

  return {
    ...document,
    id,
    position,
    node,
    entry: parse(entrySchema, node.toJSON()),
  };
}
