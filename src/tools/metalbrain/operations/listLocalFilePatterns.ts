import { deduplicate } from "@auaust/toolkit/array";

import { resolveListOption } from "#foundation/options/index";
import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants";
import { readIgnorePatterns } from "#tools/git/index";
import { issueDraftsDirectory } from "#tools/github/index";
import type { LoadedConfig } from "#project/config/index";
import type { Globs } from "#types/Globs";

export async function listLocalFilePatterns(
  config: LoadedConfig,
): Promise<Globs> {
  const git = await config.resolve("git");

  const file = await git.gitignore;

  const ignored = git.local.gitignore && file !== undefined
    ? await readIgnorePatterns(config.context.filesystem, file)
    : [];

  return resolveListOption(
    git.local.files,
    () => {
      return deduplicate([
        ...ignored,
        issueDraftsDirectory,
        handoffsDirectory,
        reportsDirectory,
      ]);
    },
    "git.local.files",
    config.context.reporter,
  );
}
