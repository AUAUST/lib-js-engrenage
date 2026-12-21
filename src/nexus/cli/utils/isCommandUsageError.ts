import { isError } from "@auaust/toolkit/error";

import { protocolVersion, usageErrorKey } from "#nexus/cli/constants";
import type { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";

/**
 * Whether `value` is a usage error of this copy's protocol version, whichever
 * copy of the library threw it.
 */
export function isCommandUsageError(
  value: unknown,
): value is CommandUsageError {
  return (
    isError(value) &&
    usageErrorKey in value &&
    value[usageErrorKey] === protocolVersion
  );
}
