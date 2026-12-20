import { isFiniteNumber } from "#metalbrain/runtimes/hooks/utils/isFiniteNumber.ts";
import { isRecord } from "#metalbrain/runtimes/hooks/utils/isRecord.ts";
import { isText } from "#metalbrain/runtimes/hooks/utils/isText.ts";
import { isThoroughnessLevel } from "#metalbrain/runtimes/hooks/utils/isThoroughnessLevel.ts";
import type {
  ThoroughnessState,
  ThoroughnessWarning,
} from "#metalbrain/runtimes/types";

function fail(path: string, expected: string): never {
  throw new Error(`Thoroughness state: ${path} must be ${expected}`);
}

function readNumber(value: unknown, path: string): number {
  return isFiniteNumber(value) ? value : fail(path, "a number");
}

/**
 * A flag a former release's file lacks, read as unset.
 */
function readFlag(value: unknown, path: string): boolean {
  if (value === undefined || value === false) {
    return false;
  }

  return value === true || fail(path, "a boolean");
}

function readWarning(value: unknown, path: string): ThoroughnessWarning {
  if (!isRecord(value)) {
    fail(path, "an object");
  }

  return {
    time: isText(value.time) ? value.time : fail(`${path}.time`, "a string"),
    gain: readNumber(value.gain, `${path}.gain`),
  };
}

function readWarnings(
  value: unknown,
  path: string,
): readonly ThoroughnessWarning[] {
  if (!Array.isArray(value)) {
    fail(path, "an array");
  }

  return value.map((warning: unknown, index) => {
    return readWarning(warning, `${path}[${index}]`);
  });
}

/**
 * Reads a subagent's thoroughness state file, failing when it does not match its
 * schema; a file of a former release, without notices, reads as notified of none.
 */
export function parseThoroughnessState(value: unknown): ThoroughnessState {
  if (!isRecord(value)) {
    fail("the file", "an object");
  }

  const {
    level,
    limit,
    notice,
    notices,
    warnings,
    start,
    opened,
    noticed,
    scanned,
  } = value;

  return {
    level: isThoroughnessLevel(level)
      ? level
      : fail("level", "a thoroughness level"),
    limit: readNumber(limit, "limit"),
    ...(notice === undefined ? {} : { notice: readNumber(notice, "notice") }),
    notices: notices === undefined ? [] : readWarnings(notices, "notices"),
    warnings: readWarnings(warnings, "warnings"),
    start: readNumber(start, "start"),
    opened: readNumber(opened, "opened"),
    noticed: readFlag(noticed, "noticed"),
    scanned: readNumber(scanned, "scanned"),
  };
}
