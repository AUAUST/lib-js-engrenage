import { map } from "@auaust/toolkit/array";
import { entries, freeze } from "@auaust/toolkit/object";

import { getEnvironmentCoverage } from "#batiment/environments/utils/getEnvironmentCoverage.ts";
import { rootScope } from "#batiment/scopes/constants.ts";
import { createScopeFinder } from "#batiment/scopes/index.ts";
import type { EnvironmentInstance } from "#batiment/environments/types/EnvironmentInstance.ts";
import type { EnvironmentPlacement } from "#batiment/environments/types/EnvironmentPlacement.ts";
import type { EnvironmentPlacements } from "#batiment/environments/types/EnvironmentPlacements.ts";
import type { RegisteredEnvironment } from "#batiment/environments/types/RegisteredEnvironment.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";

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

  const order = [rootScope, ...scopes.filter((scope) => scope !== rootScope)];

  const placed = [
    ...entries(placements.dirs).map(([path, environment]) => {
      return {
        environment,
        kind: "dirs",
        path,
      } as const;
    }),
    ...entries(placements.files).map(([path, environment]) => {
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
    [...names].flatMap((name) => {
      const own = placed
        .filter(({ environment }) => environment === name)
        .map((placement) => {
          return {
            ...placement,
            scope: findScope(placement.path),
          };
        });

      return order.flatMap((scope) => {
        const inScope = own.filter((placement) => placement.scope === scope);

        if (inScope.length === 0) {
          return [];
        }

        const dirs = inScope
          .filter(({ kind }) => kind === "dirs")
          .map(({ path }) => path);

        const files = inScope
          .filter(({ kind }) => kind === "files")
          .map(({ path }) => path);

        return [
          freeze({
            environment: name,
            scope,
            dirs: freeze(dirs),
            files: freeze(files),
            nested: listNested(placements, name, dirs),
            active: files.length > 0 || dirs.some((dir) => activeDirs.has(dir)),
          }),
        ];
      });
    }),
  );
}
