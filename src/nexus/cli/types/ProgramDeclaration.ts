import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";

/**
 * A program: the command or group its name runs.
 */
export interface ProgramDeclaration {
  readonly kind: "program";
  readonly root: CommandDeclaration;
}
