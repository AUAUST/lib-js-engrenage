import {
  getExecutableFile,
  type ResolvedRoles,
} from "#batiment/roles/index.ts";
import { findCommands } from "#tools/tsdown/utils/findCommands.ts";
import { toEntryName } from "#tools/tsdown/utils/toEntryName.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { ResolvedBin } from "#project/environments/index.ts";
import type { Entries } from "#tools/tsdown/types/Entries.ts";

export async function resolveCommandEntries(config: {
  bin: ResolvedBin;
  roles: ResolvedRoles;
  filesystem: Filesystem;
}): Promise<Entries> {
  const commandEntries: Entries = {};

  const executableFile = getExecutableFile(config.roles);

  for (const [, file] of await findCommands(config)) {
    const name = toEntryName(file, executableFile);

    const existing = commandEntries[name];

    if (existing !== undefined) {
      throw new Error(
        `Bin entry '${name}' is declared by both ${existing} and ${file}`,
      );
    }

    commandEntries[name] = file;
  }

  return commandEntries;
}
