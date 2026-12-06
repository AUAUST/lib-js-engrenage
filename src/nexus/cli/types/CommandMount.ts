import type { Loadable } from "#foundation/modules";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";

/**
 * A subcommand named up front, its declaration loaded only once matched or its
 * whole group loads, mounted under its own names whatever the declaration names.
 */
export interface CommandMount {
  readonly kind: "mount";
  readonly name: string;
  readonly aliases: readonly string[];
  /**
   * Where its declaration loads from, naming it in configuration and load errors.
   */
  readonly origin: string;
  /**
   * Whether the command it loads is plumbing, whatever its declaration states.
   */
  readonly plumbing: boolean;
  /**
   * Checks whether the command is available, without loading its declaration.
   *
   * @returns The reason it is unavailable, or `undefined` when it is available.
   */
  check?(): Promise<string | undefined>;
  load(): Promise<Loadable<CommandDeclaration>>;
}
