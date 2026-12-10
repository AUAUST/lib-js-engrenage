import { join } from "@auaust/toolkit/array";
import { inspect, isString } from "@auaust/toolkit/string";

function describe(value: unknown): string {
  if (value instanceof Error) {
    return value.message;
  }

  return isString(value) ? value : inspect(value);
}

/**
 * The message of `error`, followed by a `Caused by:` line for each of its causes,
 * each cause once; a value neither an error nor a string is inspected.
 */
export function describeError(error: unknown): string {
  const lines = [describe(error)];
  const seen = new Set<unknown>([error]);

  for (
    let cause = error instanceof Error ? error.cause : undefined;
    cause !== undefined && !seen.has(cause);
    cause = cause instanceof Error ? cause.cause : undefined
  ) {
    seen.add(cause);
    lines.push(`Caused by: ${describe(cause)}`);
  }

  return join(lines, "\n");
}
