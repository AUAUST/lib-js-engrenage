import { deduplicate } from "@auaust/toolkit/array";

import { resolveListOption } from "#foundation/options";
import { readIgnorePatterns } from "#tools/git";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

/**
 * The files `git.local.files` keeps local to a checkout, by default the ignored
 * ones and `own`, metalbrain's.
 */
export async function listLocalFilePatterns(
  config: LoadedConfig,
  own?: Globs,
): Promise<Globs> {
  const {
    ownLocalFiles,
  } = await loadMetalbrain(config.context.root, "commands/constants");

  const git = await config.resolve("git");

  const file = await git.gitignore;

  const ignored = git.local.gitignore && file !== undefined
    ? await readIgnorePatterns(config.context.filesystem, file)
    : [];

  const patterns = resolveListOption(
    git.local.files,
    () => {
      return deduplicate([...ignored, ...(own ?? ownLocalFiles)]);
    },
    "git.local.files",
    config.context.reporter,
  );

  return patterns === false ? [] : patterns;
}
