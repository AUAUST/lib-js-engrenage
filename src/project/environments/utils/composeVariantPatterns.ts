import { map } from "@auaust/toolkit/array";
import { freeze, record } from "@auaust/toolkit/object";
import type { OutputOf } from "@auaust/nexus/options";

import type { TestVariant } from "#batiment/scopes";
import type { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
import type { Glob, Globs } from "#types";

/**
 * Composes the file patterns of each test variant by name, from the tests options'
 * location and suffix around the variant's marker, ending with `extension`; none
 * while tests are disabled.
 */
export function composeVariantPatterns(
  option: OutputOf<typeof testsSchema>,
  variants: readonly TestVariant[],
  extension: Glob,
): Readonly<Partial<Record<string, Globs>>> {
  return freeze(
    record(
      map(variants, ({ name, marker }) => {
        const globs: Globs = option.enabled
          ? freeze([`${option.location}${option.suffix}${marker}${extension}`])
          : freeze([]);

        return [name, globs] as const;
      }),
    ),
  );
}
