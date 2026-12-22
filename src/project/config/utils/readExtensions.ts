import { validate } from "#foundation/options";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
import { flattenExtensions } from "#project/config/utils/flattenExtensions.ts";
import type { Extension, RawConfig } from "#project/config/types";

/**
 * Reads the extensions the config input lists, with those they bring; `source`
 * names the config in errors.
 */
export function readExtensions(
  raw: RawConfig,
  source: string,
): readonly Extension[] {
  const listed = extensionsSchema.resolve(
    validate(
      extensionsSchema.schema,
      raw.extensions,
      `extensions config in ${source}`,
    ),
    undefined,
    "extensions",
  );

  return flattenExtensions(listed);
}
