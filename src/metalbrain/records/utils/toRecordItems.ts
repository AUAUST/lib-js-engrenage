import { isString } from "@auaust/toolkit";

/**
 * The items of an entry field's `value`: a text as its one item, none when absent.
 */
export function toRecordItems(
  value: string | readonly string[] | undefined,
): readonly string[] {
  if (value === undefined) {
    return [];
  }

  return isString(value) ? [value] : value;
}
