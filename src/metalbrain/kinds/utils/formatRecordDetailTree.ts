import { isArray, isString } from "@auaust/toolkit";

import { createRecordTree } from "#metalbrain/kinds/utils/createRecordTree.ts";
import { readRecordId } from "#metalbrain/kinds/utils/readRecordId.ts";
import {
  joinRecordSites,
  type RecordFieldType,
  type RecordKind,
  type RecordTap,
  type SearchedRecord,
} from "#metalbrain/records/index.ts";
import {
  styled,
  type FieldItems,
  type ReportField,
  type ReportSpan,
  type ReportText,
  type TreeEntry,
  type TreeNode,
} from "#nexus/reports/index.ts";

const fieldRoles = {
  text: "content",
  line: "content",
  detail: "content",
  facts: "content",
  sites: "reference",
} as const satisfies Record<RecordFieldType, ReportField["role"]>;

function formatValue(value: unknown): string {
  return isString(value) ? value : JSON.stringify(value);
}

function createValue(value: unknown): ReportText | FieldItems {
  return isArray(value)
    ? { items: value.map(formatValue) }
    : formatValue(value);
}

function createEntryFields(
  kind: RecordKind,
  fields: Readonly<Record<string, unknown>>,
): ReportField[] {
  return Object.entries(fields)
    .filter(([key]) => key !== kind.title)
    .flatMap(([key, value]): ReportField[] => {
      const type = kind.fields[key]?.type;

      const field = {
        name: key,
        value: createValue(value),
        role: type === undefined ? "content" : fieldRoles[type],
      } as const;

      if (type !== "sites" || !isArray(value)) {
        return [field];
      }

      return [
        {
          ...field,
          audience: "machine",
        },
        {
          ...field,
          value: { items: joinRecordSites(value.map(formatValue)) },
          audience: "person",
        },
      ];
    });
}

function summarizeTaps(taps: readonly RecordTap[]): ReportSpan[] {
  const last = taps
    .map(({ at }) => at)
    .toSorted()
    .at(-1);

  return [
    `${taps.length}×`,
    ...(last === undefined ? [] : [" · last ", styled("time", last)]),
  ];
}

function createMetadataFields(
  created: string | undefined,
  taps: readonly RecordTap[],
): ReportField[] {
  const notes = taps
    .map(({ note }) => note)
    .filter((note) => note !== undefined);

  const tapped = taps.length === 0 ? [] : summarizeTaps(taps);

  const summary = created === undefined
    ? tapped
    : [
        styled("time", created),
        ...(tapped.length === 0 ? [] : [" · tapped ", ...tapped]),
      ];

  return [
    ...(created === undefined
      ? []
      : [
          {
            name: "created",
            value: created,
            role: "reference",
            audience: "machine",
          } as const,
        ]),
    ...(taps.length === 0
      ? []
      : [
          {
            name: "taps",
            value: {
              items: taps.map(({ at, note }) => {
                return note === undefined ? at : `${at} ${note}`;
              }),
            },
            role: "reference",
            audience: "machine",
          } as const,
        ]),
    ...(summary.length === 0
      ? []
      : [
          {
            name: created === undefined ? "tapped" : "added",
            value: { items: [summary, ...notes] },
            role: "reference",
            audience: "person",
          } as const,
        ]),
  ];
}

function createEntryNode(kind: RecordKind, record: SearchedRecord): TreeNode {
  const { entry, created, taps } = record;

  const { id: _id, ...fields } = entry;

  const title = kind.title === undefined ? undefined : fields[kind.title];

  return {
    tag: readRecordId(record),
    label: title === undefined ? "" : formatValue(title),
    fields: [
      ...createEntryFields(kind, fields),
      ...createMetadataFields(created, taps),
    ],
    children: [],
  };
}

/**
 * The tree `createRecordTree` makes of `records`, each entry tagged by its
 * ID, labelled by its title, its other fields, `created` and taps as fields,
 * `sites` as reference.
 */
export function formatRecordDetailTree(
  records: readonly SearchedRecord[],
): TreeEntry {
  return createRecordTree(records, createEntryNode);
}
