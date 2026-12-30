import {
  filter,
  filterMap,
  flatMap,
  includes,
  some,
} from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import { endsWith, split, startsWith } from "@auaust/toolkit/string";

import { anchorGlobs } from "#project/config/utils/anchorGlobs.ts";
import type { LocatedResource } from "#project/config/types";
import type { Glob, GlobGroup, Globs } from "#types";

export function createResourceIgnores(
  resources: readonly LocatedResource[],
  { covered }: { covered: Globs },
): readonly GlobGroup[] {
  const directories = flatMap(resources, ({ location }) => {
    if ("directory" in location) {
      return [location.directory];
    }

    return "globs" in location
      ? filterMap(location.globs, (glob) => {
          const directory = glob.slice(0, -"/**".length);

          return endsWith(glob, "/**") && !/[*?[\]{}!]/u.test(directory)
            ? directory
            : undefined;
        })
      : [];
  });

  const segments = filter(covered, (glob) => !/[/*?[!]/.test(glob));

  function isCovered(path: string): boolean {
    return (
      some(directories, (directory) => {
        return startsWith(path, `${directory}/`) && path !== `${directory}/**`;
      }) || some(split(path, "/"), (segment) => includes(segments, segment))
    );
  }

  function listPathLine(path: string): Globs {
    return isCovered(path) ? [] : [`/${path}`];
  }

  const groups = new Map<string, Glob[]>();

  const emitted = new Set<Glob>();

  for (const { title, location } of resources) {
    const lines = "globs" in location
      ? filter(flatMap(location.globs, anchorGlobs), (line) => {
          return startsWith(line, "!") || !isCovered(line.slice(1));
        })
      : listPathLine("file" in location ? location.file : location.directory);

    const group = getOrSet(groups, title, () => []);

    for (const line of lines) {
      if (addIfAbsent(emitted, line)) {
        group.push(line);
      }
    }
  }

  return flatMap([...groups], ([title, globs]) => {
    return globs.length === 0 ? [] : [{ title, globs }];
  });
}
