import { hasErrorCode } from "@auaust/toolkit/error";

/**
 * Whether `error` reports a missing path, `ENOENT`, or a parent that is no
 * directory, `ENOTDIR`.
 */
export function isMissingError(error: unknown): boolean {
  return hasErrorCode(error, "ENOENT", "ENOTDIR");
}
