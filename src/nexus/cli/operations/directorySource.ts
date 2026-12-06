import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { isFunction } from "@auaust/toolkit";
import { get } from "@auaust/toolkit/object";
import type { MaybePromise } from "@auaust/toolkit/types";

import { isMissingError, pathExists } from "#foundation/filesystem";
import { commandMount } from "#nexus/cli/operations/commandMount.ts";
import { commandSource } from "#nexus/cli/operations/commandSource.ts";
import { forwardingCommand } from "#nexus/cli/operations/forwardingCommand.ts";
import { getRunContext } from "#nexus/cli/operations/getRunContext.ts";
import type {
  CommandDeclaration,
  CommandLoader,
  CommandMount,
  ProgramDeclaration,
} from "#nexus/cli/types";
import type { Directories, Directory, File } from "#types";

function isProgram(value: unknown): value is ProgramDeclaration {
  return get(value, "kind") === "program";
}

async function listNames(directory: Directory): Promise<readonly string[]> {
  try {
    const names = await readdir(directory);

    return names.toSorted();
  } catch (error) {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  }
}

/**
 * The root of the program `file` default-exports.
 *
 * @throws {TypeError} When its default export is no program.
 */
async function loadProgramRoot(file: File): Promise<CommandDeclaration> {
  const loaded: unknown = await import(pathToFileURL(file).href);

  const declared = get(loaded, "default");

  if (!isProgram(declared)) {
    throw new TypeError(`${file} default-exports no program`);
  }

  return declared.root;
}

function forwardExecutable(name: string, file: File): CommandDeclaration {
  return forwardingCommand({
    name,
    async action() {
      const { runNodeFile } = await import("#foundation/processes");

      return async (args: string[]) => {
        process.exitCode = await runNodeFile(file, args, {
          signal: getRunContext().signal,
        });
      };
    },
  });
}

async function mountDirectory(
  directory: Directory,
  name: string,
  {
    entry,
    executable,
    plumbing,
  }: { entry: File; executable: File | undefined; plumbing: boolean },
): Promise<CommandMount | undefined> {
  const entryFile = join(directory, name, entry);

  if (await pathExists(entryFile)) {
    return commandMount({
      name,
      origin: entryFile,
      plumbing,
      load() {
        return loadProgramRoot(entryFile);
      },
    });
  }

  if (executable === undefined) {
    return;
  }

  const executableFile = join(directory, name, executable);

  if (await pathExists(executableFile)) {
    return commandMount({
      name,
      origin: executableFile,
      plumbing,
      load() {
        return Promise.resolve(forwardExecutable(name, executableFile));
      },
    });
  }
}

/**
 * Declares a loader of one command per subdirectory of `directories`, named
 * after it; two subdirectories sharing a name fail as a configuration error
 * where the whole group loads.
 *
 * @pure
 */
export function directorySource({
  directories,
  entry,
  executable,
  shadowable = false,
  plumbing = false,
}: {
  /**
   * Relative to the working directory, listed when the loader runs; a missing
   * one holds no command.
   */
  directories: Directories | (() => MaybePromise<Directories>);
  /**
   * The subdirectory's module default-exporting a program, whose root mounts
   * into the current run, loaded only once routing needs it.
   */
  entry: File;
  /**
   * The module a subdirectory lacking `entry` runs in a Node process of its own,
   * receiving the arguments after its name, its exit code the run's.
   */
  executable?: File | undefined;
  /**
   * Whether its names that an earlier subcommand or loader provides yield,
   * instead of failing as a configuration error.
   */
  shadowable?: boolean;
  /**
   * Whether its commands are plumbing, like git's: help lists them only on
   * `--plumbing` or under their own path.
   */
  plumbing?: boolean;
}): CommandLoader {
  return async () => {
    const listed = isFunction(directories) ? await directories() : directories;

    const mounts = await Promise.all(
      listed.map(async (directory) => {
        const names = await listNames(directory);

        return Promise.all(
          names.map((name) => {
            return mountDirectory(directory, name, {
              entry,
              executable,
              plumbing,
            });
          }),
        );
      }),
    );

    return commandSource({
      commands: mounts.flat().filter((mount) => {
        return mount !== undefined;
      }),
      shadowable,
    });
  };
}
