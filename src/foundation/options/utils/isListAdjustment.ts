import { isPlainObject } from "@auaust/toolkit";

import type {
  ListAdjustment,
  ManagedListOption,
} from "#foundation/options/types";

/**
 * Whether a list option's value adjusts its defaults rather than replacing,
 * keeping or disabling them.
 */
export function isListAdjustment<Item>(
  option: ManagedListOption<Item> | undefined,
): option is ListAdjustment<Item> {
  return isPlainObject(option);
}
