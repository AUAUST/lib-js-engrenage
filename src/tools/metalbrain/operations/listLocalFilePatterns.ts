import { deduplicate } from "@auaust/toolkit/array";

import { resolveListOption } from "#foundation/options";
import { ownLocalFiles } from "#metalbrain/commands/constants";
import { readIgnorePatterns } from "#tools/git";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

/**
 * The files `git.local.files` keeps local to a checkout, by default the ignored
 * ones and `own`, metalbrain's.
 */
export async function listLocalFilePatterns(
  config: LoadedConfig,
  own: Globs = ownLocalFiles,
): Promise<Globs> {
  const git = await config.resolve("git");

  const file = await git.gitignore;

  const ignored = git.local.gitignore && file !== undefined
    ? await readIgnorePatterns(config.context.filesystem, file)
    : [];

  const patterns = resolveListOption(
    git.local.files,
    () => {
      return deduplicate([...ignored, ...own]);
    },
    "git.local.files",
    config.context.reporter,
  );

  return patterns === false ? [] : patterns;
}
