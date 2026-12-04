import { posix } from "node:path";

import { getOwn } from "@auaust/toolkit/object";

import { getDirectoryEnvironment } from "#batiment/environments/utils/getDirectoryEnvironment.ts";
import type { EnvironmentPlacements } from "#batiment/environments/types";
import type { File } from "#types";

/**
 * The environment of `file`, relative to the scope root: its file placement,
 * else its nearest directory placement, which replaces any enclosing one whole.
 */
export function getFileEnvironment(
  placements: EnvironmentPlacements,
  file: File,
): string | undefined {
  return (
    getOwn(placements.files, file) ??
    getDirectoryEnvironment(placements, posix.dirname(file))
  );
}
