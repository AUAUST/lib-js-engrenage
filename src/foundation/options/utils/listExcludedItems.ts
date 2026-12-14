import { isListAdjustment } from "#foundation/options/utils/isListAdjustment.ts";
import { toListItems } from "#foundation/options/utils/toListItems.ts";
import type { ManagedListOption } from "#foundation/options/types";

/**
 * The items a list option's adjustment excludes from its defaults; none
 * for any other value.
 */
export function listExcludedItems<Item extends string>(
  option: ManagedListOption<Item> | undefined,
): readonly Item[] {
  return isListAdjustment(option) ? toListItems(option.exclude) : [];
}
