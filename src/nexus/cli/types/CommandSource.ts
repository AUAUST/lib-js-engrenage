import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";

/**
 * Commands a command loader provides together.
 */
export interface CommandSource {
  readonly kind: "source";
  readonly commands: readonly CommandEntry[];
  /**
   * Whether its names that an earlier subcommand or loader provides yield,
   * instead of failing as a configuration error.
   */
  readonly shadowable: boolean;
}
