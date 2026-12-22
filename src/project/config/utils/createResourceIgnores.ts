import { filterMap, flatMap, includes } from "@auaust/toolkit/array";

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

          return glob.endsWith("/**") && !/[*?[\]{}!]/u.test(directory)
            ? directory
            : undefined;
        })
      : [];
  });

  const segments = covered.filter((glob) => !/[/*?[!]/.test(glob));

  function isCovered(path: string): boolean {
    return (
      directories.some((directory) => {
        return path.startsWith(`${directory}/`) && path !== `${directory}/**`;
      }) || path.split("/").some((segment) => includes(segments, segment))
    );
  }

  function listPathLine(path: string): Globs {
    return isCovered(path) ? [] : [`/${path}`];
  }

  const groups = new Map<string, Glob[]>();

  const emitted = new Set<Glob>();

  for (const { title, location } of resources) {
    const lines = "globs" in location
      ? flatMap(location.globs, anchorGlobs).filter((line) => {
          return line.startsWith("!") || !isCovered(line.slice(1));
        })
      : listPathLine("file" in location ? location.file : location.directory);

    const group = groups.get(title) ?? [];

    groups.set(title, group);

    for (const line of lines) {
      if (emitted.has(line)) {
        continue;
      }

      emitted.add(line);

      group.push(line);
    }
  }

  return flatMap([...groups], ([title, globs]) => {
    return globs.length === 0 ? [] : [{ title, globs }];
  });
}
