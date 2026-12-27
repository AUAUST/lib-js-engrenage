import type { GenericSchema } from "valibot";

import {
  listOptionSchema,
  type Default,
  type Description,
  type ListOption,
} from "@auaust/nexus/options";

import { declare } from "#foundation/options/config/declarers/declare.ts";
import { resolveListOption } from "#foundation/options/utils/resolveListOption.ts";
import type { Declaration } from "#foundation/options/ports";
import type { WarningContext } from "#foundation/options/types";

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
    merge: { kind: "list" },
    adjust(input, fallback, context: Context & WarningContext, path) {
      return resolveListOption(input, fallback, path, context.reporter);
    },
  });
}
