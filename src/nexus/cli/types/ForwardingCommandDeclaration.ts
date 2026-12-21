import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { Lazy } from "#nexus/cli/types/Lazy.ts";

/**
 * A command passing every argument after its name, options and `--help` included,
 * to its action as they come; it takes no run options.
 */
export interface ForwardingCommandDeclaration {
  readonly kind: "forwarding";
  readonly name: string;
  readonly aliases: readonly string[];
  readonly description?: Lazy<string, [path: CommandPath]>;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  readonly consider?: Lazy<string, [path: CommandPath]>;
  /**
   * Whether the command serves other programs, like git's plumbing, and so
   * do those below it.
   */
  readonly plumbing: boolean;
  readonly action: unknown;
}
