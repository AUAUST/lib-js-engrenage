import { array, exactOptional, union, type GenericSchema } from "valibot";

import { closedObjectSchema } from "#foundation/options/config/schemas/closedObjectSchema.ts";
import type { ListOption } from "#foundation/options/types";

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
    closedObjectSchema({
      prepend: exactOptional(items),
      append: exactOptional(items),
      exclude: exactOptional(items),
    }),
  ]);
}
