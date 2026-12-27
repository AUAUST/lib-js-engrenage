import { filter, flatMap, map, some } from "@auaust/toolkit/array";
import { entries, freeze } from "@auaust/toolkit/object";

import { getEnvironmentCoverage } from "#batiment/environments/utils/getEnvironmentCoverage.ts";
import { createScopeFinder } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import type {
  EnvironmentInstance,
  EnvironmentPlacement,
  EnvironmentPlacements,
  RegisteredEnvironment,
} from "#batiment/environments/types";
import type { Directories, Directory } from "#types";

function listNested(
  placements: EnvironmentPlacements,
  environment: string,
  dirs: Directories,
): readonly EnvironmentPlacement[] {
  const nested = new Map<Directory, EnvironmentPlacement>();

  for (const dir of dirs) {
    for (const placement of getEnvironmentCoverage(placements, dir).nested) {
      if (placement.environment !== environment) {
        nested.set(placement.dir, placement);
      }
    }
  }

  return freeze([...nested.values()]);
}

/**
 * One instance per registered environment and scope its placements reach,
 * in registration then `scopes` order, active with a file placement or a
 * directory in `activeDirs`.
 */
export function listEnvironmentInstances(
  registered: readonly RegisteredEnvironment[],
  placements: EnvironmentPlacements,
  scopes: Directories,
  activeDirs: ReadonlySet<Directory>,
): readonly EnvironmentInstance[] {
  const findScope = createScopeFinder(scopes);

  const order = [rootScope, ...filter(scopes, (scope) => scope !== rootScope)];

  const placed = [
    ...map(entries(placements.dirs), ([path, environment]) => {
      return {
        environment,
        kind: "dirs",
        path,
      } as const;
    }),
    ...map(entries(placements.files), ([path, environment]) => {
      return {
        environment,
        kind: "files",
        path,
      } as const;
    }),
  ];

  const names = new Set(
    map(registered, ({ registration }) => {
      return registration.name;
    }),
  );

  return freeze(
    flatMap([...names], (name) => {
      const own = map(
        filter(placed, ({ environment }) => {
          return environment === name;
        }),
        (placement) => {
          return {
            ...placement,
            scope: findScope(placement.path),
          };
        },
      );

      return flatMap(order, (scope) => {
        const inScope = filter(own, (placement) => placement.scope === scope);

        if (inScope.length === 0) {
          return [];
        }

        const dirs = map(
          filter(inScope, ({ kind }) => {
            return kind === "dirs";
          }),
          ({ path }) => {
            return path;
          },
        );

        const files = map(
          filter(inScope, ({ kind }) => {
            return kind === "files";
          }),
          ({ path }) => {
            return path;
          },
        );

        return [
          freeze({
            environment: name,
            scope,
            dirs: freeze(dirs),
            files: freeze(files),
            nested: listNested(placements, name, dirs),
            active: (
              files.length > 0 ||
              some(dirs, (dir) => {
                return activeDirs.has(dir);
              })
            ),
          }),
        ];
      });
    }),
  );
}
