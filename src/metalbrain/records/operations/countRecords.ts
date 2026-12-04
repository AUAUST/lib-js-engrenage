import { isString } from "@auaust/toolkit";

import { recurringEntryCount } from "#metalbrain/records/constants.ts";
import { listRecords } from "#metalbrain/records/operations/listRecords.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * The entries of `kind` and their taps counted by field value, ignoring case and
 * surrounding spaces, highest count first: each value as its first entry spells
 * it, and whether it is recurring, counted `recurringEntryCount` times or more.
 */
export async function countRecords(
  filesystem: Filesystem,
  kind: RecordKind & {
    /**
     * The field whose values the entries are counted by.
     */
    readonly groupBy: string;
  },
): Promise<{ value: string; count: number; recurring: boolean }[]> {
  const counts = new Map<string, { value: string; count: number }>();

  for (const { entry, taps } of await listRecords(filesystem, kind)) {
    const value = entry[kind.groupBy];

    if (!isString(value)) {
      continue;
    }

    const key = value.trim().toLowerCase();

    const counted = counts.get(key) ?? { value: value.trim(), count: 0 };

    counted.count += 1 + taps.length;

    counts.set(key, counted);
  }

  return [...counts.values()]
    .toSorted((first, second) => second.count - first.count)
    .map(({ value, count }) => {
      return {
        value,
        count,
        recurring: count >= recurringEntryCount,
      };
    });
}
