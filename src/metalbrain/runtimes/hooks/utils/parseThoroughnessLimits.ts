import { isFiniteNumber } from "#metalbrain/runtimes/hooks/utils/isFiniteNumber.ts";
import { isRecord } from "#metalbrain/runtimes/hooks/utils/isRecord.ts";
import type {
  ThoroughnessLevel,
  ThoroughnessLimits,
} from "#metalbrain/runtimes/types";

function fail(path: string, expected: string): never {
  throw new Error(`Thoroughness limits: ${path} must be ${expected}`);
}

/**
 * Reads the thoroughness limits file, failing unless it gives each thoroughness
 * level a positive token count and any notice a share between 0 and 1.
 */
export function parseThoroughnessLimits(value: unknown): ThoroughnessLimits {
  if (!isRecord(value)) {
    fail("the file", "an object");
  }

  const levels = isRecord(value.levels)
    ? value.levels
    : fail("levels", "an object");

  function read(level: ThoroughnessLevel): number {
    const limit = levels[level];

    return isFiniteNumber(limit) && limit > 0
      ? limit
      : fail(`levels.${level}`, "a positive number");
  }

  const { notice } = value;

  if (
    notice !== undefined &&
    !(isFiniteNumber(notice) && notice > 0 && notice < 1)
  ) {
    fail("notice", "a number between 0 and 1");
  }

  return {
    levels: { scoped: read("scoped"), standard: read("standard") },
    ...(notice === undefined ? {} : { notice }),
  };
}
