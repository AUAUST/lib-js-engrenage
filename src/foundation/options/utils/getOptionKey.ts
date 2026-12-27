import type { OptionPath } from "@auaust/nexus/options";

/**
 * A text identifying `path` alone, to key options by their path.
 */
export function getOptionKey(path: OptionPath): string {
  return JSON.stringify(path);
}
