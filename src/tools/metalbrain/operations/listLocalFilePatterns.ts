import { deduplicate } from "@auaust/toolkit/array";

import { resolveListOption } from "#foundation/options";
import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants";
import { issueDraftsDirectory } from "#metalbrain/planning";
import { readIgnorePatterns } from "#tools/git";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

export async function listLocalFilePatterns(
  config: LoadedConfig,
): Promise<Globs> {
  const git = await config.resolve("git");

  const file = await git.gitignore;

  const ignored = git.local.gitignore && file !== undefined
    ? await readIgnorePatterns(config.context.filesystem, file)
    : [];

  const patterns = resolveListOption(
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

  return patterns === false ? [] : patterns;
}
