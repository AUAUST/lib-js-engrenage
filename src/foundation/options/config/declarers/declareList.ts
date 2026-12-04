import type { GenericSchema } from "valibot";

import { declare } from "#foundation/options/config/declarers/declare.ts";
import { listOptionSchema } from "#foundation/options/config/schemas/listOptionSchema.ts";
import { resolveListOption } from "#foundation/options/utils/resolveListOption.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { Default } from "#foundation/options/ports/Default.ts";
import type { Description } from "#foundation/options/types/Description.ts";
import type { ListOption } from "#foundation/options/types/ListOption.ts";
import type { WarningContext } from "#foundation/options/types/WarningContext.ts";

/**
 * Declares a list option: a missing input resolves to the `optional` default, an
 * item or array replaces it, and `prepend`, `append` and `exclude` adjust it.
 * Reports through the context's reporter duplicated items and excluded items
 * absent from the default.
 *
 * @stable
 */
export function declareList<Item extends string, Context = unknown>(
  item: GenericSchema<Item>,
  options: {
    /**
     * Describes the option in its schema.
     */
    description?: Description;
    /**
     * The list a missing input resolves to, and adjustments apply to.
     */
    optional: Default<readonly Item[], Context>;
  },
): Declaration<
  ListOption<Item> | undefined,
  readonly Item[],
  NoInfer<Context> & WarningContext
> {
  return declare(listOptionSchema(item), {
    ...options,
    adjust(input, fallback, context: Context & WarningContext, path) {
      return resolveListOption(input, fallback, path, context.reporter);
    },
  });
}
