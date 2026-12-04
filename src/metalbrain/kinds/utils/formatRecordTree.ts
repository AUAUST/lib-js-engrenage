import { createRecordTree } from "#metalbrain/kinds/utils/createRecordTree.ts";
import { formatRecordText } from "#metalbrain/kinds/utils/formatRecordText.ts";
import { readRecordId } from "#metalbrain/kinds/utils/readRecordId.ts";
import type { SearchedRecord } from "#metalbrain/records/index.ts";
import type { TreeEntry } from "#nexus/reports/index.ts";

/**
 * The tree of `records` as `createRecordTree` makes it, every entry tagged by
 * its ID, its text as `formatRecordText` makes it without its category.
 */
export function formatRecordTree(
  records: readonly SearchedRecord[],
): TreeEntry {
  return createRecordTree(records, (kind, record) => {
    return {
      tag: readRecordId(record),
      label: formatRecordText(kind, record, { category: false }),
      children: [],
    };
  });
}
