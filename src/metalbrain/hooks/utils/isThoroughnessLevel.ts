import { thoroughnessLevels } from "#metalbrain/hooks/constants";
import type { ThoroughnessLevel } from "#metalbrain/hooks/types";

/**
 * Judged against `thoroughnessLevels`, so a level only the thoroughness
 * limits declare fails.
 */
export function isThoroughnessLevel(
  value: unknown,
): value is ThoroughnessLevel {
  return thoroughnessLevels.some((level) => level === value);
}
