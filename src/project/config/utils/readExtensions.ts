import { validate } from "#foundation/options";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";
import { flattenExtensions } from "#project/config/utils/flattenExtensions.ts";
import type { Extension, RawConfig } from "#project/config/types";
import type { PackageName } from "#types";

/**
 * Reads the extensions and package names the config input lists, flattened;
 * `source` names the config in errors.
 */
export function readExtensions(
  raw: RawConfig,
  source: string,
): readonly (Extension | PackageName)[] {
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
