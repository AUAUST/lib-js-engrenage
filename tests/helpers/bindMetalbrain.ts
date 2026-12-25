import { createMetalbrain } from "#bin/metalbrain";
import { refuseFallback } from "#tests/helpers/refuseFallback.ts";

/**
 * The `metalbrain` program over the projects its own config states, any
 * other failing.
 */
export function bindMetalbrain() {
  return createMetalbrain({ loadProvider: refuseFallback });
}
