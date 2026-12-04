import { isString } from "@auaust/toolkit";

import type { RecordFieldType } from "#metalbrain/records/types/RecordFieldType.ts";

/**
 * The value an entry stores for a field of `type`: a text as is, none for an
 * empty list, a one-item detail as text.
 */
export function toRecordValue(
  type: RecordFieldType,
  value: string | readonly string[] | undefined,
): string | readonly string[] | undefined {
  if (isString(value)) {
    return value;
  }

  if (value === undefined || value.length === 0) {
    return;
  }

  return type === "detail" && value.length === 1 ? value[0] : value;
}
