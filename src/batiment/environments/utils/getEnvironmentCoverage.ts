import { filter, map } from "@auaust/toolkit/array";
import { entries, freeze } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { getDirectoryEnvironment } from "#batiment/environments/utils/getDirectoryEnvironment.ts";
import type {
  EnvironmentCoverage,
  EnvironmentPlacements,
} from "#batiment/environments/types";
import type { Directory } from "#types";

/**
 * Lists the environments covering `dir`'s subtree: the one placed at or above
 * it, and the directory placements nested below it in registration order.
 */
export function getEnvironmentCoverage(
  placements: EnvironmentPlacements,
  dir: Directory,
): EnvironmentCoverage {
  return freeze({
    environment: getDirectoryEnvironment(placements, dir),
    nested: freeze(
      map(
        filter(entries(placements.dirs), ([placed]) => {
          return startsWith(placed, `${dir}/`);
        }),
        ([placed, environment]) => freeze({ environment, dir: placed }),
      ),
    ),
  });
}
