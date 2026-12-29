import { isError } from "@auaust/toolkit/error";
import { get } from "@auaust/toolkit/object";

/**
 * Whether `error` is an error carrying the `code` Node gives its own.
 */
export function hasErrorCode(error: unknown, code: string): boolean {
  return isError(error) && get(error, "code") === code;
}
