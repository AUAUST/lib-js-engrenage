import type { ListedRecord } from "#metalbrain/records/types/ListedRecord.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * A listed entry searched among several kinds, with its kind.
 */
export interface SearchedRecord extends ListedRecord {
  readonly kind: RecordKind;
}
