import type { GenericSchema } from "valibot";

import { declare } from "#foundation/options/config/declarers/declare.ts";
import { managedListOptionSchema } from "#foundation/options/config/schemas/managedListOptionSchema.ts";
import { unset } from "#foundation/options/utils/unset.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { Description } from "#foundation/options/types/Description.ts";
import type { ManagedListOption } from "#foundation/options/types/ManagedListOption.ts";

/**
 * Declares a list option that its consumer resolves against its own defaults:
 * the value is the validated input, `undefined` when missing.
 *
 * @stable
 */
export function declareManagedList<Item extends string>(
  item: GenericSchema<Item>,
  options: {
    /**
     * Describes the option in its schema.
     */
    description: Description;
    /**
     * Describes the consumer's default in the option's schema.
     */
    explain: string;
  },
): Declaration<
  ManagedListOption<Item> | undefined,
  ManagedListOption<Item> | undefined,
  unknown
> {
  // @debt the default is computed per tsconfig target by the produce functions of typescript/setup, and the declaration only documents it
  return declare(managedListOptionSchema(item), {
    description: options.description,
    optional: unset(options.explain),
  });
}
