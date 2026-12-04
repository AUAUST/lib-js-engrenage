import {
  array,
  exactOptional,
  strictObject,
  union,
  type GenericSchema,
} from "valibot";

import type { ListOption } from "#foundation/options/types/ListOption.ts";

/**
 * Accepts one item or a list of items, or an object of `prepend`, `append` and
 * `exclude` items, rejecting other keys.
 */
export function listOptionSchema<Item>(
  item: GenericSchema<Item>,
): GenericSchema<ListOption<Item>> {
  const items = union([item, array(item)]);

  return union([
    items,
    strictObject({
      prepend: exactOptional(items),
      append: exactOptional(items),
      exclude: exactOptional(items),
    }),
  ]);
}
