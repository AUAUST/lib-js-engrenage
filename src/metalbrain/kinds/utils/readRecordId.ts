import { isString } from "@auaust/toolkit";

import type { ListedRecord } from "#metalbrain/records/index.ts";

/**
 * The ID of a listed entry, `(no ID)` when it has none.
 */
export function readRecordId({ entry }: ListedRecord): string {
  return isString(entry.id) ? entry.id : "(no ID)";
}
