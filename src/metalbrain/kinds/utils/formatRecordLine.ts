import { formatRecordText } from "#metalbrain/kinds/utils/formatRecordText.ts";
import { readRecordId } from "#metalbrain/kinds/utils/readRecordId.ts";
import type { ListedRecord, RecordKind } from "#metalbrain/records/index.ts";

/**
 * A listed entry of `kind` on one line, as its kind's `list` prints it: its ID,
 * then its text as `formatRecordText` makes it.
 */
export function formatRecordLine(
  kind: RecordKind,
  record: ListedRecord,
  {
    category = true,
  }: {
    /**
     * `false` leaves out the backlog entry's category.
     */
    category?: boolean;
  } = {},
): string {
  return `${readRecordId(record)} ${formatRecordText(kind, record, { category })}`;
}
