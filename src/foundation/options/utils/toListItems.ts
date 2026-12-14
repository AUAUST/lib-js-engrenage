import { isString } from "@auaust/toolkit";
import type { MaybeArray } from "@auaust/toolkit/types";

/**
 * The items of a list option's field, a single item as a list of one.
 */
export function toListItems<Item extends string>(
  value: MaybeArray<Item> | undefined,
): readonly Item[] {
  if (value === undefined) {
    return [];
  }

  return isString(value) ? [value] : value;
}
