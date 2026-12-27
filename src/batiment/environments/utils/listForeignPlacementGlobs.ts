import { escape } from "minimatch";

import { filter, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { getDirectoryEnvironment } from "#batiment/environments/utils/getDirectoryEnvironment.ts";
import { listForeignPlacements } from "#batiment/environments/utils/listForeignPlacements.ts";
import type { EnvironmentPlacements } from "#batiment/environments/types";
import type { Directory, Globs } from "#types";

/**
 * Lists the globs of what other environments' placements take below `dir`:
 * each directory and file placement there of another environment than the one
 * placed at or above it.
 */
export function listForeignPlacementGlobs(
  placements: EnvironmentPlacements,
  dir: Directory,
): Globs {
  const environment = getDirectoryEnvironment(placements, dir);

  const files = map(
    filter(entries(placements.files), ([file, owner]) => {
      return owner !== environment && startsWith(file, `${dir}/`);
    }),
    ([file]) => escape(file),
  );

  return [
    ...map(listForeignPlacements(placements, dir), (placement) => {
      return `${escape(placement.dir)}/**`;
    }),
    ...files,
  ];
}
