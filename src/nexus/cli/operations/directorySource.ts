import { pathToFileURL } from "node:url";

import { isFunction } from "@auaust/toolkit";
import { defined, get } from "@auaust/toolkit/object";
import type { MaybePromise } from "@auaust/toolkit/types";

import { commandMount } from "#nexus/cli/operations/commandMount.ts";
import { commandSource } from "#nexus/cli/operations/commandSource.ts";
import { forwardingCommand } from "#nexus/cli/operations/forwardingCommand.ts";
import { getRunContext } from "#nexus/cli/operations/getRunContext.ts";
import { listPrograms } from "#nexus/cli/operations/listPrograms.ts";
import type {
  CommandDeclaration,
  CommandMount,
  CommandSource,
  ListedProgram,
  ProgramDeclaration,
} from "#nexus/cli/types";
import type { Directories, File } from "#types";

function isProgram(value: unknown): value is ProgramDeclaration {
  return get(value, "kind") === "program";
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

function mountProgram(
  { name, file, kind }: ListedProgram,
  plumbing: boolean,
): CommandMount {
  return commandMount({
    name,
    origin: file,
    plumbing,
    load() {
      return kind === "entry"
        ? loadProgramRoot(file)
        : Promise.resolve(forwardExecutable(name, file));
    },
  });
}

/**
 * Declares a loader of one command per program `listPrograms` finds in
 * `directories`; two programs sharing a name fail as a configuration error where
 * the whole group loads.
 *
 * @confined
 */
export function directorySource({
  directories,
  entry,
  executable,
  shadowable = false,
  plumbing = false,
  label,
}: {
  /**
   * Relative to the working directory, read once routing reaches the source; a
   * missing one holds no command.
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
   * Whether its names that an earlier subcommand or source provides yield,
   * instead of failing as a configuration error.
   */
  shadowable?: boolean;
  /**
   * Whether its commands are plumbing, like git's: help lists them only on
   * `--plumbing` or under their own path.
   */
  plumbing?: boolean;
  /**
   * Names the source in errors, as in `the <label> loader`.
   */
  label?: string;
}): CommandSource {
  /** @effectful */
  async function readSelection() {
    return {
      directories: isFunction(directories) ? await directories() : directories,
      entry,
      executable,
    };
  }

  return commandSource({
    /** @effectful */
    async commands() {
      const programs = await listPrograms(await readSelection());

      return programs.map((listed) => {
        return mountProgram(listed, plumbing);
      });
    },
    /** @effectful */
    async find(name) {
      const [found] = await listPrograms({ ...(await readSelection()), name });

      return found === undefined ? undefined : mountProgram(found, plumbing);
    },
    shadowable,
    ...defined({ label }),
  });
}
