import { assemble } from "@auaust/toolkit/array";
import { defined, freeze } from "@auaust/toolkit/object";

import { helpCommandName } from "#nexus/cli/constants";
import { describeArgumentUsage } from "#nexus/cli/operations/describeArgumentUsage.ts";
import { describeCommandUsage } from "#nexus/cli/operations/describeCommandUsage.ts";
import { describeDeclared } from "#nexus/cli/operations/describeDeclared.ts";
import { describeHelpOptions } from "#nexus/cli/operations/describeHelpOptions.ts";
import { loadDeclarations } from "#nexus/cli/operations/loadDeclarations.ts";
import { loadHelpText } from "#nexus/cli/operations/loadHelpText.ts";
import { recordHelpFailure } from "#nexus/cli/utils/recordHelpFailure.ts";
import type {
  CommandDeclaration,
  CommandPath,
  HelpArgument,
  HelpFacts,
  HelpReading,
} from "#nexus/cli/types";

interface LoadedFacts {
  readonly facts: HelpFacts;
  readonly usage: string;
}

/**
 * Loads what help states of the command at `path`, `subcommands` being those it
 * lists, and its usage; a failing text, option or argument is recorded.
 */
export async function loadHelpFacts(
  {
    declaration,
    path,
  }: {
    readonly declaration: CommandDeclaration;
    readonly path: CommandPath;
  },
  {
    isRoot,
    subcommands,
  }: {
    readonly isRoot: boolean;
    readonly subcommands: readonly CommandDeclaration[];
  },
  context: Omit<HelpReading, "path">,
): Promise<LoadedFacts> {
  const { aliases } = declaration;
  const reading: HelpReading = { ...context, path };

  const texts = Promise.all([
    loadHelpText(declaration.description, reading, "description"),
    loadHelpText(declaration.consider, reading, "consideration"),
  ]);

  if (declaration.kind === "forwarding") {
    const [description, consider] = await texts;

    return {
      facts: freeze({
        ...defined({ description, consider }),
        aliases,
        arguments: freeze([]),
        options: freeze([]),
        subcommands: freeze([]),
      }),
      usage: describeCommandUsage(declaration, []),
    };
  }

  const loaded = await loadDeclarations(reading.reader, declaration, path);

  for (const kind of ["options", "arguments"] as const) {
    for (const error of loaded.failures[kind]) {
      recordHelpFailure(reading, kind, error);
    }
  }

  const [[description, consider], options, declared, after] = await Promise.all(
    [
      texts,
      describeHelpOptions(loaded.options, reading),
      Promise.all(
        loaded.arguments.map(async (argument): Promise<HelpArgument> => {
          return freeze({
            usage: describeArgumentUsage(argument),
            optional: argument.optional,
            variadic: argument.variadic,
            ...defined({ separator: argument.separator }),
            ...defined(await describeDeclared(argument, reading)),
          });
        }),
      ),
      loadHelpText(declaration.help.after, reading, "help"),
    ],
  );

  return {
    facts: freeze(
      defined({
        description,
        consider,
        aliases,
        arguments: freeze(declared),
        options: freeze(options),
        subcommands: freeze(
          assemble(
            subcommands.map((subcommand) => {
              return subcommand.name;
            }),
            isRoot && [helpCommandName],
          ),
        ),
        after,
      }),
    ),
    usage: describeCommandUsage(declaration, loaded.arguments),
  };
}
