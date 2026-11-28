import { iterable } from "@auaust/toolkit";

/**
 * The values as code spans, comma-separated.
 */
export function listDefaults(values: readonly string[]): string {
  return iterable.join(
    iterable.map(values, (value) => `\`${value}\``),
    ", ",
  );
}
