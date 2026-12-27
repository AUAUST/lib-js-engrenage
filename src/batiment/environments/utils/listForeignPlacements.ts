import { filter } from "@auaust/toolkit/array";

import { getEnvironmentCoverage } from "#batiment/environments/utils/getEnvironmentCoverage.ts";
import type {
  EnvironmentPlacement,
  EnvironmentPlacements,
} from "#batiment/environments/types";
import type { Directory } from "#types";

/**
 * Lists the directory placements below `dir` of another environment than the
 * one placed at or above it.
 */
export function listForeignPlacements(
  placements: EnvironmentPlacements,
  dir: Directory,
): readonly EnvironmentPlacement[] {
  const { environment, nested } = getEnvironmentCoverage(placements, dir);

  return filter(nested, (placement) => placement.environment !== environment);
}
