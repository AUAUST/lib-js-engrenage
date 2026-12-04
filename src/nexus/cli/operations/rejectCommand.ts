import { join } from "@auaust/toolkit/array";

import { helpCommandName } from "#nexus/cli/constants.ts";
import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import { describeFailures } from "#nexus/cli/utils/describeFailures.ts";
import { suggestName } from "#nexus/cli/utils/suggestName.ts";
import type { createCommandLookup } from "#nexus/cli/operations/createCommandLookup.ts";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";

/**
 * The usage error for `name`, which no subcommand of `declaration` at `path`
 * from the program's name provides, suggesting the closest name among those its
 * subcommands and the loaders that load provide, named in `group` when given,
 * followed by the error of each of its loaders and mounts failing to load.
 *
 * @throws {TypeError} When two sources of the group that load provide one name,
 * the later not shadowable.
 */
export async function rejectCommand(
  lookup: ReturnType<typeof createCommandLookup>,
  declaration: CommandDeclaration,
  name: string,
  { path, group }: { path: CommandPath; group?: CommandPath },
): Promise<CommandUsageError> {
  const isRoot = path.length === 1;

  const { commands, unavailable, failures } = declaration.kind === "parsing"
    ? await lookup.list(declaration, path, isRoot ? [helpCommandName] : [])
    : {
        commands: [],
        unavailable: [],
        failures: [],
      };

  const known = [...commands, ...unavailable].flatMap((subcommand) => {
    return [subcommand.name, ...subcommand.aliases];
  });

  return new CommandUsageError(
    join(
      [
        `unknown command '${name}'${group === undefined ? "" : ` in '${group.join(" ")}'`}${suggestName(name, isRoot ? [...known, helpCommandName] : known)}`,
        ...describeFailures(failures),
      ],
      "\n",
    ),
  );
}
