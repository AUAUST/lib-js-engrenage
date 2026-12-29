import { posix } from "node:path";

import { iterable, toArray } from "@auaust/toolkit";
import { filter, flatMap, includes, map, some } from "@auaust/toolkit/array";
import { endsWith, split } from "@auaust/toolkit/string";

import { withExtensions } from "#foundation/filesystem";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type { LanguageEntry } from "#batiment/languages";
import type { Directories, Directory, Files, Glob } from "#types";

function listChildDirectories(files: Files, dir: Directory): Directories {
  return toArray(
    iterable.unique(
      iterable.filterMap(files, (file) => {
        if (!isBelow(dir, file)) {
          return;
        }

        const [child, ...rest] = split(file.slice(dir.length + 1), "/");

        return rest.length === 0 ? undefined : `${dir}/${child}`;
      }),
    ),
  );
}

interface KeptPlacements {
  readonly dirs: Directories;
  readonly files: Files;
}

interface LevelExclusion {
  readonly files: Files;
  readonly languages: readonly LanguageEntry[];
}

function excludeLevel(
  dir: Directory,
  kept: Files,
  { files, languages }: LevelExclusion,
): readonly Glob[] {
  const extensions = flatMap(languages, (language) => language.extensions);

  if (!some(kept, (file) => posix.dirname(file) === dir)) {
    return map(languages, (language) => {
      return withExtensions(`${dir}/*`, language.extensions);
    });
  }

  return filter(files, (file) => {
    return (
      posix.dirname(file) === dir &&
      !includes(kept, file) &&
      some(extensions, (extension) => endsWith(file, extension))
    );
  });
}

export function excludeAround(
  dir: Directory,
  kept: KeptPlacements,
  level: LevelExclusion,
): readonly Glob[] {
  if (!some([...kept.dirs, ...kept.files], (path) => isBelow(dir, path))) {
    return [`${dir}/**`];
  }

  return [
    ...excludeLevel(dir, kept.files, level),
    ...flatMap(
      filter(listChildDirectories(level.files, dir), (child) => {
        return !includes(kept.dirs, child);
      }),
      (child) => {
        return excludeAround(child, kept, level);
      },
    ),
  ];
}
