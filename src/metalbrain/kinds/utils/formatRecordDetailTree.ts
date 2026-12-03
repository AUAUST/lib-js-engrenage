import { isArray, isString } from "@auaust/toolkit";

import { createRecordTree } from "#metalbrain/kinds/utils/createRecordTree";
import { readRecordId } from "#metalbrain/kinds/utils/readRecordId";
import type { RecordKind, SearchedRecord } from "#metalbrain/records/index";
import type { TreeEntry, TreeNode } from "#nexus/reports/index";

function formatValue(value: unknown): string {
  return isString(value) ? value : JSON.stringify(value);
}

function createFieldNode(key: string, value: unknown): TreeNode {
  return isArray(value)
    ? {
        label: `${key}:`,
        children: value.map((item) => {
          return { label: formatValue(item), children: [] };
        }),
      }
    : { label: `${key}: ${formatValue(value)}`, children: [] };
}

function createEntryNode(kind: RecordKind, record: SearchedRecord): TreeNode {
  const { entry, created, taps } = record;

  const { id: _id, ...fields } = entry;

  const title = kind.title === undefined ? undefined : fields[kind.title];

  return {
    tag: readRecordId(record),
    label: title === undefined ? "" : formatValue(title),
    children: [
      ...Object.entries(fields)
        .filter(([key]) => key !== kind.title)
        .map(([key, value]) => createFieldNode(key, value)),
      ...(created === undefined ? [] : [createFieldNode("created", created)]),
      ...(taps.length === 0
        ? []
        : [
            createFieldNode(
              "taps",
              taps.map(({ at, note }) => {
                return note === undefined ? at : `${at} ${note}`;
              }),
            ),
          ]),
    ],
  };
}

/**
 * The tree `createRecordTree` makes of `records`, each entry tagged by its ID
 * and labelled by its title, its other fields, `created` and taps under it.
 */
export function formatRecordDetailTree(
  records: readonly SearchedRecord[],
): TreeEntry {
  return createRecordTree(records, createEntryNode);
}
