import { posix } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { getExecutableFile, type ResolvedRoles } from "#batiment/roles";
import { filesIn, type Filesystem } from "#foundation/filesystem";
import type { BinExecutable, ResolvedBin } from "#project/environments/types";
import type { File } from "#types";

function toStem(file: File, executableFile: File | undefined): string {
  return posix.basename(file) === executableFile
    ? posix.dirname(file)
    : file.slice(0, -posix.extname(file).length);
}

async function listConfiguredFiles(
  configured: Readonly<Record<string, File>>,
  filesystem: Filesystem,
): Promise<(readonly [command: string, file: File])[]> {
  return awaitAll(
    map(
      entries(configured),
      async ([command, file]): Promise<readonly [string, File]> => {
        if (!(await filesystem.exists(file))) {
          throw new Error(
            `Command '${command}' points to ${file}, which does not exist`,
          );
        }

        return [command, file];
      },
    ),
  );
}

/**
 * Maps each bin command to the source executable it runs: `bin.entries` when set,
 * otherwise each `*.ts` file of the bin directories, named after it, and each
 * subdirectory holding the `executable` role file, named after the subdirectory.
 *
 * @throws When a configured entry's file is missing, or two files give
 * one command.
 */
export async function resolveBinExecutables({
  bin,
  roles,
  filesystem,
}: {
  bin: ResolvedBin;
  roles: ResolvedRoles;
  filesystem: Filesystem;
}): Promise<Readonly<Record<string, BinExecutable>>> {
  const executableFile = getExecutableFile(roles);

  if (bin.entries !== undefined) {
    const configured = await listConfiguredFiles(bin.entries, filesystem);

    return fromEntries(
      map(configured, ([command, file]) => {
        return [command, { file, stem: toStem(file, executableFile) }];
      }),
    );
  }

  // @debt restates the program-directory convention `listPrograms` of `@auaust/extendo/discovery` owns, listing through the staged filesystem's glob where `listPrograms` reads the disk
  const files = await filesystem.glob(
    filesIn(
      bin.dirs,
      executableFile === undefined ? ["*.ts"] : ["*.ts", `*/${executableFile}`],
    ),
  );

  const executables: Record<string, BinExecutable> = {};

  for (const file of files) {
    const stem = toStem(file, executableFile);

    const command = posix.basename(stem);

    const existing = executables[command];

    if (existing !== undefined) {
      throw new Error(
        `Bin command '${command}' is declared by both ${existing.file} and ${file}`,
      );
    }

    executables[command] = { file, stem };
  }

  return executables;
}
