import { posix } from "node:path";

import { getOwn } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import type { EnvironmentPlacements } from "#batiment/environments/types";
import type { Directory } from "#types";

/**
 * The environment of the nearest directory placement at or above `dir`,
 * relative to the scope root.
 *
 * @throws When `dir` is absolute.
 */
export function getDirectoryEnvironment(
  { dirs }: EnvironmentPlacements,
  dir: Directory,
): string | undefined {
  if (posix.isAbsolute(dir)) {
    throw new Error(
      `Expected a directory relative to the scope root, received "${dir}"`,
    );
  }

  for (
    let current = dir;
    current !== rootScope && current !== "";
    current = posix.dirname(current)
  ) {
    const environment = getOwn(dirs, current);

    if (environment !== undefined) {
      return environment;
    }
  }
}
