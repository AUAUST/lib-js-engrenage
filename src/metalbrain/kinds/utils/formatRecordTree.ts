import { createRecordTree } from "#metalbrain/kinds/utils/createRecordTree";
import { formatRecordText } from "#metalbrain/kinds/utils/formatRecordText";
import { readRecordId } from "#metalbrain/kinds/utils/readRecordId";
import type { SearchedRecord } from "#metalbrain/records/index";
import type { TreeEntry } from "#nexus/reports/index";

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
