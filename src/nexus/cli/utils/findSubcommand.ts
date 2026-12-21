import { isEntry } from "#nexus/cli/utils/isEntry.ts";
import type { CommandDeclaration, CommandEntry } from "#nexus/cli/types";

/**
 * The subcommand `declaration` declares or mounts that `name` names, by its name
 * or an alias, loading none of its sources and mounts.
 *
 * @pure
 */
export function findSubcommand(
  declaration: CommandDeclaration,
  name: string,
): CommandEntry | undefined {
  return declaration.kind === "parsing"
    ? declaration.subcommands.filter(isEntry).find((entry) => {
        return entry.name === name || entry.aliases.includes(name);
      })
    : undefined;
}
