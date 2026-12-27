import {
  assemble,
  filter,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import {
  getEnvironmentCoverage,
  type EnvironmentPlacements,
} from "#batiment/environments";
import type { Directory } from "#types";

function isWithin(path: Directory, dir: Directory): boolean {
  return path === dir || startsWith(path, `${dir}/`);
}

// @debt maps placements to the namespace directory holding them here, beside listNamespaceEnvironments' own walk over the same coverage, instead of one environments helper both read
/**
 * Lists, by directory of a namespace, the environments covering it: the one
 * placed at or above it, and those placed below it outside a nested directory
 * of the namespace.
 */
export function listDirectoryEnvironments(
  placements: EnvironmentPlacements,
  directories: readonly Directory[],
): ReadonlyMap<Directory, readonly string[]> {
  return new Map(
    map(directories, (directory) => {
      const {
        environment,
        nested,
      } = getEnvironmentCoverage(placements, directory);

      const inner = filter(directories, (other) => {
        return other !== directory && isWithin(other, directory);
      });

      const own = filter(nested, ({ dir }) => {
        return !some(inner, (other) => isWithin(dir, other));
      });

      return [
        directory,
        toDeduplicated(
          assemble(
            environment !== undefined && [environment],
            map(own, (placement) => {
              return placement.environment;
            }),
          ),
        ),
      ] as const;
    }),
  );
}
