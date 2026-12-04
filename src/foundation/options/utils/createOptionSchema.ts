import {
  description,
  literal,
  optional,
  pipe,
  union,
  type GenericSchema,
} from "valibot";

import { describeDefault } from "#foundation/options/utils/describeDefault.ts";
import type { Default } from "#foundation/options/ports/Default.ts";
import type { Description } from "#foundation/options/types/Description.ts";

/**
 * Wraps `core` into an option's schema, its description ending with the
 * default's `@default` line.
 */
export function createOptionSchema(
  core: GenericSchema,
  options: {
    /**
     * Lines describing the option.
     */
    description: Description | undefined;
    /**
     * The default the `@default` line describes.
     */
    fallback: Default<unknown, never> | undefined;
    /**
     * Whether the schema accepts a missing input.
     */
    optional: boolean;
    /**
     * Whether the schema accepts `false`, disabling the option.
     */
    disabled: boolean;
  },
): GenericSchema {
  const lines = [
    ...(options.description === undefined ? [] : [options.description].flat()),
    ...(options.fallback === undefined
      ? []
      : [`@default ${describeDefault(options.fallback)}`]),
  ];

  const flagged = options.disabled ? union([literal(false), core]) : core;

  const described = lines.length === 0
    ? flagged
    : pipe(flagged, description(lines.join("\n")));

  return options.optional ? optional(described) : described;
}
