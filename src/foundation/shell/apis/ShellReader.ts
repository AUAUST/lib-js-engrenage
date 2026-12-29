import type { Stmt } from "sh-syntax";

import type { ShellCommand } from "#foundation/shell/types";

/**
 * Reads the commands of one parsed script.
 */
export interface ShellReader {
  /**
   * Adds every simple command `statements` run to `sink`, nested ones included,
   * and to `top` those no other command holds.
   */
  readStatements(
    statements: readonly Stmt[],
    sink: ShellCommand[],
    top: ShellCommand[],
  ): void;
}
