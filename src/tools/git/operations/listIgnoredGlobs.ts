import { join, relative } from "node:path";

import { filterMap, map, some } from "@auaust/toolkit/array";
import { endsWith, split, startsWith } from "@auaust/toolkit/string";

import { escapeGlob, pathExists, toPosixPath } from "#foundation/filesystem";
import { gitDirectory } from "#tools/git/constants";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Globs } from "#types";

const ignoredStatus = "!! ";

/**
 * Lists, relative to `base`, the paths Git ignores within it, each escaped into
 * a glob matching only itself, a directory as a `<directory>/**` glob; nothing
 * outside a repository or for a base inside an ignored directory.
 */
export async function listIgnoredGlobs(
  repository: Directory,
  base: Directory,
): Promise<Globs> {
  if (!(await pathExists(join(repository, gitDirectory)))) {
    return [];
  }

  const located = toPosixPath(relative(repository, base));

  const output = await runGit(repository, [
    "status",
    "--porcelain",
    "-z",
    "--no-renames",
    "--ignored=matching",
    "--untracked-files=normal",
    "--",
    located || ".",
  ]);

  const prefix = located === "" ? "" : `${located}/`;

  const ignored = filterMap(
    split(output, "\0"),
    (entry) => startsWith(entry, ignoredStatus),
    (entry) => entry.slice(ignoredStatus.length),
  );

  if (
    some(ignored, (entry) => {
      return endsWith(entry, "/") && startsWith(prefix, entry);
    })
  ) {
    return [];
  }

  return map(ignored, (entry) => {
    if (!startsWith(entry, prefix)) {
      throw new Error(
        `Git lists \`${entry}\` as ignored outside \`${located}\`.`,
      );
    }

    const glob = escapeGlob(entry.slice(prefix.length));

    return endsWith(entry, "/") ? `${glob}**` : glob;
  });
}
