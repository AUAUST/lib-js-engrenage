import type { OptionPath } from "#foundation/options/types";

/**
 * A text identifying `path` alone, to key options by their path.
 */
export function getOptionKey(path: OptionPath): string {
  return JSON.stringify(path);
}
