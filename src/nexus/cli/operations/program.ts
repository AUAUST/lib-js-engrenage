import { freeze } from "@auaust/toolkit/object";

import { helpCommandName } from "#nexus/cli/constants";
import { findSubcommand } from "#nexus/cli/utils/findSubcommand.ts";
import type { CommandDeclaration, ProgramDeclaration } from "#nexus/cli/types";

/**
 * Declares a program running `root`; a root group holds nexus's `help` command
 * besides its own subcommands.
 *
 * @throws {TypeError} When `root` declares a `help` subcommand.
 * @pure
 */
export function program({
  root,
}: {
  /**
   * The command or group the program's name runs.
   */
  root: CommandDeclaration;
}): ProgramDeclaration {
  if (findSubcommand(root, helpCommandName) !== undefined) {
    throw new TypeError(
      `The ${root.name} program declares the ${helpCommandName} command, which nexus reserves`,
    );
  }

  return freeze({ kind: "program", root });
}
