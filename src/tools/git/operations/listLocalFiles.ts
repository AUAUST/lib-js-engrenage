import { iterable } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";
import { includes, split, startsWith } from "@auaust/toolkit/string";

import { relativeWithin, resolveWithin } from "#foundation/filesystem";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { ResolvedGit } from "#tools/git/types";
import type { Directory, Files, Globs } from "#types";

export async function listLocalFiles(
  git: ResolvedGit,
  base: Directory,
  globs: Globs,
  files: Files,
): Promise<Files> {
  if (files.length === 0 || globs.length === 0) {
    return [];
  }

  const directory = relativeWithin(git.root, base);

  const patterns = base === git.root
    ? globs
    : map(globs, (glob) => {
        const negative = startsWith(glob, "!");
        const pattern = negative ? glob.slice(1) : glob;
        const prefix = negative ? "!" : "";

        return includes(pattern.slice(0, -1), "/")
          ? `${prefix}/${directory}/${pattern.replace(/^\//u, "")}`
          : `${prefix}/${directory}/**/${pattern}`;
      });

  const paths = iterable.map(files, (file) => {
    return relativeWithin(git.root, resolveWithin(base, file));
  });

  const output = await runGit(git.root, [
    "ls-files",
    "--cached",
    "--others",
    "--ignored",
    "-z",
    ...iterable.flatMap(patterns, (pattern) => ["-x", pattern]),
    "--",
    ...paths,
  ]);

  return map(
    filter(split(output, "\0"), (file) => file !== ""),
    (file) => relativeWithin(base, resolveWithin(git.root, file)),
  );
}
