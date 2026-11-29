import type { Loadable } from "#foundation/modules/index";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry";
import type { CommandSource } from "#nexus/cli/types/CommandSource";

/**
 * Loads subcommands of a group known only once loaded, called only when no
 * earlier subcommand or loader of the group provides the name routing seeks.
 */
export type CommandLoader = () => Promise<
  Loadable<CommandEntry | readonly CommandEntry[] | CommandSource>
>;
