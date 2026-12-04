import type { HelpContract } from "#nexus/cli/types/HelpContract.ts";
import type { HelpUnavailable } from "#nexus/cli/types/HelpUnavailable.ts";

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
