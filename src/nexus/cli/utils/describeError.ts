import { join } from "@auaust/toolkit/array";
import { isError } from "@auaust/toolkit/error";

import { describeThrown } from "#foundation/thrown";

/**
 * The message of `error`, followed by a `Caused by:` line for each of its causes,
 * each cause once; a value neither an error nor a string is inspected.
 */
export function describeError(error: unknown): string {
  const lines = [describeThrown(error)];
  const seen = new Set<unknown>([error]);

  for (
    let cause = isError(error) ? error.cause : undefined;
    cause !== undefined && !seen.has(cause);
    cause = isError(cause) ? cause.cause : undefined
  ) {
    seen.add(cause);
    lines.push(`Caused by: ${describeThrown(cause)}`);
  }

  return join(lines, "\n");
}
