import { backlog } from "#metalbrain/backlog/constants.ts";
import {
  formatBacklogEntryLine,
  formatBacklogEntryTitle,
} from "#metalbrain/backlog/index.ts";
import { formatLogEntryLine } from "#metalbrain/logs/index.ts";
import type { ListedRecord, RecordKind } from "#metalbrain/records/index.ts";

// @debt the `category` flag branches backlog's line format only; a kind declaring its own line parts would let trees and lists compose them
/**
 * The text of a listed entry of `kind` after its ID, as its kind's `list` prints
 * it, its tap count closing it once it has taps.
 */
export function formatRecordText(
  kind: RecordKind,
  record: ListedRecord,
  {
    category = true,
  }: {
    /**
     * `false` leaves out the backlog entry's category, for output showing
     * it above the line.
     */
    category?: boolean;
  } = {},
): string {
  const formatBacklog = category
    ? formatBacklogEntryLine
    : formatBacklogEntryTitle;

  const line = kind.name === backlog.name
    ? formatBacklog(record)
    : formatLogEntryLine(kind, record);

  const { length } = record.taps;

  return length === 0
    ? line
    : `${line} (${length} tap${length === 1 ? "" : "s"})`;
}
