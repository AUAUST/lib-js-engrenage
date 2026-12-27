import { resolveListOption } from "@auaust/nexus/options";
import { deduplicate } from "@auaust/toolkit/array";

import { createListWarnings, type LoadedConfig } from "#project/config";
import { readIgnorePatterns } from "#tools/git";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain/package";
import type { Directory, Globs } from "#types";

async function loadOwnFiles(root: Directory): Promise<Globs> {
  if (!(await declaresMetalbrain(root))) {
    return [];
  }

  const { ownLocalFiles } = await loadMetalbrain(root, "commands/constants");

  return ownLocalFiles;
}

/**
 * The files `git.local.files` keeps local to a checkout, by default the ignored
 * ones and `own`, those of metalbrain's package when the project declares it.
 */
export async function listLocalFilePatterns(
  config: LoadedConfig,
  own?: Globs,
): Promise<Globs> {
  const ownFiles = own ?? (await loadOwnFiles(config.context.root));

  const git = await config.resolve("git");

  const file = await git.gitignore;

  const ignored = git.local.gitignore && file !== undefined
    ? await readIgnorePatterns(config.context.filesystem, file)
    : [];

  const patterns = resolveListOption(
    git.local.files,
    () => {
      return deduplicate([...ignored, ...ownFiles]);
    },
    await createListWarnings(config, "git", ["git", "local", "files"]),
  );

  return patterns === false ? [] : patterns;
}
