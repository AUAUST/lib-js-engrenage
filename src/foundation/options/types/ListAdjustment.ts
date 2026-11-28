import type { MaybeArray } from "@auaust/toolkit/types";

/**
 * Changes to a default list: items to put before and after it, and items
 * to drop from it.
 */
export interface ListAdjustment<Item> {
  prepend?: MaybeArray<Item>;
  append?: MaybeArray<Item>;
  exclude?: MaybeArray<Item>;
}
