import type { HelpContract } from "#nexus/cli/types/HelpContract";
import type { HelpUnavailable } from "#nexus/cli/types/HelpUnavailable";

/**
 * A help's contract, with what it leaves out.
 */
export interface HelpDescription {
  readonly contract: HelpContract;
  /**
   * Each command a mount's check reports unavailable.
   */
  readonly unavailable: readonly HelpUnavailable[];
  /**
   * The error of each loader, check, mount and layer that failed to
   * load, once each.
   */
  readonly failures: readonly unknown[];
}
