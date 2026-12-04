import { thoroughnessLevels } from "#metalbrain/runtimes/hooks/constants.ts";
import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";

/**
 * Judged against `thoroughnessLevels`, so a level only the thoroughness
 * limits declare fails.
 */
export function isThoroughnessLevel(
  value: unknown,
): value is ThoroughnessLevel {
  return thoroughnessLevels.some((level) => level === value);
}
