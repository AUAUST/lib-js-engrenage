import { deduplicate } from "@auaust/toolkit/array";

import { resolveListOption } from "#foundation/options/index.ts";
import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants.ts";
import { readIgnorePatterns } from "#tools/git/index.ts";
import { issueDraftsDirectory } from "#tools/github/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Globs } from "#types/Globs.ts";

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
