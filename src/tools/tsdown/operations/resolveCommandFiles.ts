import { posix } from "node:path";

import {
  getExecutableFile,
  type ResolvedRoles,
} from "#batiment/roles/index.ts";
import { builtExtension } from "#tools/tsdown/constants.ts";
import { findCommands } from "#tools/tsdown/utils/findCommands.ts";
import { toEntryName } from "#tools/tsdown/utils/toEntryName.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { ResolvedBin } from "#project/environments/index.ts";

export async function resolveCommandFiles(
  config: {
    bin: ResolvedBin;
    roles: ResolvedRoles;
    filesystem: Filesystem;
  },
  outDir: string,
): Promise<Record<string, string>> {
  const commandFiles: Record<string, string> = {};

  const executableFile = getExecutableFile(config.roles);

  for (const [command, file] of await findCommands(config)) {
    if (command in commandFiles) {
      throw new Error(`Command '${command}' is declared more than once`);
    }

    commandFiles[
      command
    ] = `./${posix.join(outDir, `${toEntryName(file, executableFile)}${builtExtension}`)}`;
  }

  return commandFiles;
}
