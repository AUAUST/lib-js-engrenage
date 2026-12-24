import { map } from "@auaust/toolkit/array";

import { validate } from "#foundation/options";
import { readListedExtensions, type ListedExtensions } from "#nexus/extensions";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
import type { Extension, RawConfig } from "#project/config/types";

/**
 * What the config input, from `source`, lists in `extensions` and takes of each
 * library; a choice lists the package it names unless already registered.
 *
 * @throws {Error} The input is malformed, or two choices state one library.
 */
export function readExtensions(
  raw: RawConfig,
  {
    source,
    builtins,
  }: {
    source: string;
    builtins: readonly Extension[];
  },
): ListedExtensions<Extension> {
  return readListedExtensions<Extension>(
    extensionsSchema.resolve(
      validate(
        extensionsSchema.schema,
        raw.extensions,
        `extensions config in ${source}`,
      ),
      undefined,
      "extensions",
    ),
    {
      source,
      builtins: map(builtins, ({ name }) => name),
    },
  );
}
