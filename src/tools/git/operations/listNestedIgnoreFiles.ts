import { join } from "node:path";

import { filter, filterMap, map, sort } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { endsWith, split, startsWith } from "@auaust/toolkit/string";

import { gitignoreFile } from "#constants";
import { pathExists, resolveWithin } from "#foundation/filesystem";
import { gitDirectory } from "#tools/git/constants";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, Files } from "#types";

const ignoredStatus = "!! ";

const nestedIgnoreFiles = `:(glob)*/**/${gitignoreFile}`;

/**
 * The ignore files below `base`, its own excluded, that Git reads: those
 * outside ignored directories, an ignore file ignoring itself included; none
 * outside a repository.
 */
export async function listNestedIgnoreFiles(
  repository: Directory,
  base: Directory,
): Promise<Files> {
  if (!(await pathExists(join(repository, gitDirectory)))) {
    return [];
  }

  const [listed, status] = await awaitAll([
    runGit(base, [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "--deduplicate",
      "--",
      nestedIgnoreFiles,
    ]),
    runGit(base, [
      "status",
      "--porcelain",
      "-z",
      "--no-renames",
      "--ignored=matching",
      "--untracked-files=all",
      "--",
      nestedIgnoreFiles,
    ]),
  ]);

  const selfIgnored = filterMap(
    split(status, "\0"),
    (entry) => {
      return (
        startsWith(entry, ignoredStatus) && endsWith(entry, `/${gitignoreFile}`)
      );
    },
    (entry) => resolveWithin(repository, entry.slice(ignoredStatus.length)),
  );

  const read = map(
    filter(split(listed, "\0"), (file) => file !== ""),
    (file) => resolveWithin(base, file),
  );

  return sort([...read, ...selfIgnored]);
}
