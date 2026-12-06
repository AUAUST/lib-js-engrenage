import { composer } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { locateFile, type ConfigResolver } from "#project/config";
import {
  resolveTsconfig,
  type ResolvedEnvironmentTsconfig,
  type ResolvedEnvironmentTsconfigOption,
} from "#project/tsconfig";
import type { File } from "#types";

/**
 * The tsconfig of a resolved option, its unset `path` defaulting to `defaultFile`
 * and located on first read; `file` is `undefined` when sync manages none.
 */
export function createEnvironmentTsconfig(
  config: ConfigResolver,
  option: ResolvedEnvironmentTsconfigOption,
  defaultFile: File,
): ResolvedEnvironmentTsconfig {
  const { location, ...resolved } = resolveTsconfig(option, defaultFile);

  function path(): Promise<File | undefined> {
    return location === undefined
      ? Promise.resolve(undefined)
      : locateFile(config.context, location.file, location.configured);
  }

  return freeze(composer.compose({ ...resolved }, composer.getters({ path })));
}
