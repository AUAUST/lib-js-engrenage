import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";

/**
 * The token limit of each thoroughness level: the context an agent may gain over
 * its first call before it is warned.
 */
export interface ThoroughnessLimits {
  readonly levels: Readonly<Record<ThoroughnessLevel, number>>;
  /**
   * The share of the limit notifying an agent to settle its remaining scope.
   */
  readonly notice?: number;
}
