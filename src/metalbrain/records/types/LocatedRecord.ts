import type { FoundRecord } from "#metalbrain/records/types/FoundRecord.ts";
import type { RecordKind } from "#metalbrain/records/types/RecordKind.ts";

/**
 * An entry found from the ID a command was given: the entry's kind and the entry
 * as `findRecord` finds it.
 */
export interface LocatedRecord {
  readonly kind: RecordKind;
  readonly found: FoundRecord;
}
