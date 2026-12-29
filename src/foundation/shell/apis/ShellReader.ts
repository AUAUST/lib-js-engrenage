import type { ShellCommand } from "#foundation/shell/types";

/**
 * Reads the commands of one parsed script.
 */
export interface ShellReader {
  /**
   * Lists every simple command the script runs, in source order, each command
   * nested in a substitution following the command holding it.
   */
  readCommands(): ShellCommand[];
}
