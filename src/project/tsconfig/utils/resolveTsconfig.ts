import { freeze } from "@auaust/toolkit/object";

import type { ResolvedEnvironmentTsconfigOption } from "#project/tsconfig/types";
import type { File } from "#types";

/**
 * Flattens an environment tsconfig option, its unset `path` defaulting
 * to `defaultFile`.
 */
export function resolveTsconfig(
  option: ResolvedEnvironmentTsconfigOption,
  defaultFile: File,
) {
  if (!option.enabled) {
    return freeze({
      file: undefined,
      location: undefined,
      extends: undefined,
      include: undefined,
      exclude: undefined,
      lib: undefined,
      types: undefined,
      compilerOptions: {},
      unmanaged: [],
      check: false,
    });
  }

  const file = option.path ?? defaultFile;

  return freeze({
    file,
    location: { file, configured: option.path !== undefined },
    extends: option.extends,
    include: option.include,
    exclude: option.exclude,
    lib: option.lib,
    types: option.types,
    compilerOptions: option.compilerOptions,
    unmanaged: option.unmanaged,
    check: option.check,
  });
}
