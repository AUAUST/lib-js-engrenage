import type { Loadable } from "#foundation/modules/index";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry";
import type { CommandSource } from "#nexus/cli/types/CommandSource";

/**
 * Loads subcommands of a group known only once loaded, called only when no
 * earlier subcommand or loader of the group provides the name routing seeks.
 */
export interface CommandLoader {
  (): Promise<Loadable<CommandEntry | readonly CommandEntry[] | CommandSource>>;
  /**
   * Names the loader in errors, as in `the <label> loader`; without one, its
   * position among the group's subcommands does.
   */
  readonly label?: string;
}
