import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";
import type { ThoroughnessWarning } from "#metalbrain/runtimes/types/ThoroughnessWarning.ts";

/**
 * A subagent's thoroughness state, tracking its current contact, opened by its
 * brief or its caller's latest message.
 */
export interface ThoroughnessState {
  readonly level: ThoroughnessLevel;
  readonly limit: number;
  /**
   * The share of the limit at which each contact is notified, unless it
   * is warned first.
   */
  readonly notice?: number;
  /**
   * The notices given, apart from the warnings past the limit.
   */
  readonly notices: readonly ThoroughnessWarning[];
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
   * Whether the contact was notified.
   */
  readonly noticed: boolean;
  /**
   * The transcript bytes already scanned for caller messages.
   */
  readonly scanned: number;
}
