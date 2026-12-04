import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";
import type { ThoroughnessWarning } from "#metalbrain/runtimes/types/ThoroughnessWarning.ts";

/**
 * A subagent's thoroughness state, tracking its current contact, opened by its
 * brief or its caller's latest message.
 */
export interface ThoroughnessState {
  readonly level: ThoroughnessLevel;
  readonly limit: number;
  readonly warnings: readonly ThoroughnessWarning[];
  /**
   * The context at the contact's first call.
   */
  readonly start: number;
  /**
   * The index of the contact's first warning.
   */
  readonly opened: number;
  /**
   * The transcript bytes already scanned for caller messages.
   */
  readonly scanned: number;
}
