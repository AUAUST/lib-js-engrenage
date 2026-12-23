import { lazy, type GenericSchema } from "valibot";

import { freeze } from "@auaust/toolkit/object";

import { replaced } from "#foundation/options/constants";
import type { Declaration } from "#foundation/options/ports";
import type { LayerMerge } from "#foundation/options/types";

/**
 * Declares an option as the one `target` returns, read on first use, so a
 * declaration can hold itself.
 *
 * @stable
 */
export function declareReference<Input, Output, Context>(
  target: () => Declaration<Input, Output, Context>,
): Declaration<Input, Output, Context> {
  function resolve(input: unknown, context: Context, path: string): Output {
    return target().resolve(input, context, path);
  }

  const merge: LayerMerge = {
    kind: "reference",
    target: () => {
      return target().merge ?? replaced;
    },
  };

  return freeze({
    schema: lazy((): GenericSchema<Input> => target().schema),
    merge,
    resolve,
  });
}
