import { isArray, isFunction } from "@auaust/toolkit";
import { freeze, keys } from "@auaust/toolkit/object";

import {
  helpCommandFacts,
  helpCommandName,
  reservedHelpOptions,
  versionHelpOption,
} from "#nexus/cli/constants";
import { createCommandLookup } from "#nexus/cli/operations/createCommandLookup.ts";
import { createRunOptions } from "#nexus/cli/operations/createRunOptions.ts";
import { describeArgumentUsage } from "#nexus/cli/operations/describeArgumentUsage.ts";
import { describeCommandUsage } from "#nexus/cli/operations/describeCommandUsage.ts";
import { describeHelpOption } from "#nexus/cli/operations/describeHelpOption.ts";
import { loadHelpLayer } from "#nexus/cli/operations/loadHelpLayer.ts";
import { splitHelpFacts } from "#nexus/cli/utils/splitHelpFacts.ts";
import type {
  CommandDeclaration,
  CommandPath,
  HelpArgument,
  HelpDescription,
  HelpFacts,
  HelpListing,
  HelpUnavailable,
  ProgramDeclaration,
} from "#nexus/cli/types";

interface Mounted {
  readonly declaration: CommandDeclaration;
  readonly path: CommandPath;
  /**
   * Whether the command is plumbing, declared so or below a plumbing command.
   */
  readonly plumbing: boolean;
}

/**
 * The subcommands each group under a command provides, every source loaded.
 */
type Provided = ReadonlyMap<CommandDeclaration, readonly CommandDeclaration[]>;

/**
 * What loading every group under a command records apart from the subcommands.
 */
interface Omitted {
  readonly unavailable: HelpUnavailable[];
  readonly failures: unknown[];
}

function isFoldable(declaration: CommandDeclaration): boolean {
  return (
    declaration.kind === "parsing" &&
    declaration.action === undefined &&
    declaration.subcommands.length > 0
  );
}

function holdsAll(
  holder: CommandDeclaration,
  held: CommandDeclaration,
  provided: Provided,
): boolean {
  const holding = provided.get(holder) ?? [];
  const heldCommands = provided.get(held) ?? [];

  return (
    heldCommands.length > 0 &&
    heldCommands.every((subcommand) => {
      return holding.includes(subcommand);
    })
  );
}

/**
 * Sorts the subcommands of a group into listings: each its own, but sibling
 * groups without an action whose subcommands one holds all of the other's.
 *
 * @confined
 */
function foldSiblings(
  subcommands: readonly CommandDeclaration[],
  provided: Provided,
): CommandDeclaration[][] {
  const listings: CommandDeclaration[][] = [];

  for (const subcommand of subcommands) {
    const listing = isFoldable(subcommand)
      ? listings.find((members) => {
          return members.some((member) => {
            return (
              isFoldable(member) &&
              (holdsAll(member, subcommand, provided) ||
                holdsAll(subcommand, member, provided))
            );
          });
        })
      : undefined;

    if (listing === undefined) {
      listings.push([subcommand]);
    } else {
      listing.push(subcommand);
    }
  }

  return listings;
}

/**
 * Walks the commands under `declaration` at `path`, depth first, listing each
 * declaration once at every path mounting it, sibling groups folded.
 *
 * @confined
 */
function collectListings(target: Mounted, provided: Provided): Mounted[][] {
  const listings: Mounted[][] = [[target]];
  const owners = new Map<CommandDeclaration, Mounted[]>();

  function visit(
    parent: CommandDeclaration,
    parentPath: CommandPath,
    parentPlumbing: boolean,
  ) {
    for (const members of foldSiblings(provided.get(parent) ?? [], provided)) {
      const listing = (
        members
          .map((member) => {
            return owners.get(member);
          })
          .find((owned) => {
            return owned !== undefined;
          }) ?? []
      );

      if (listing.length === 0) {
        listings.push(listing);
      }

      for (const member of members) {
        const memberPath = freeze([...parentPath, member.name]);
        const memberPlumbing = parentPlumbing || member.plumbing;

        owners.set(member, listing);

        listing.push({
          declaration: member,
          path: memberPath,
          plumbing: memberPlumbing,
        });

        visit(member, memberPath, memberPlumbing);
      }
    }
  }

  visit(target.declaration, target.path, target.plumbing);

  return listings;
}

/**
 * Loads every source of each group under `declaration` at `path`, the program's
 * own command names reserved at its root, recording in `provided` the subcommands
 * each provides, in `omitted` each mount its check reports unavailable and the
 * error of each loader, check and mount failing to load.
 *
 * @throws {TypeError} When two sources of a group that load provide one name,
 * the later not shadowable.
 */
async function loadGroups(
  lookup: ReturnType<typeof createCommandLookup>,
  { declaration, path }: Pick<Mounted, "declaration" | "path">,
  program: ProgramDeclaration,
  provided: Map<CommandDeclaration, readonly CommandDeclaration[]>,
  omitted: Omitted,
): Promise<void> {
  if (
    declaration.kind !== "parsing" ||
    declaration.subcommands.length === 0 ||
    provided.has(declaration)
  ) {
    return;
  }

  provided.set(declaration, []);

  const listed = await lookup.list(
    declaration,
    [program.root.name, ...path],
    path.length === 0 ? [helpCommandName] : [],
  );

  provided.set(declaration, listed.commands);

  omitted.unavailable.push(
    ...listed.unavailable.map(({ name, aliases, reason }) => {
      return freeze({
        path: freeze([...path, name]),
        aliases,
        reason,
      });
    }),
  );

  omitted.failures.push(...listed.failures);

  await Promise.all(
    listed.commands.map((subcommand) => {
      return loadGroups(
        lookup,
        { declaration: subcommand, path: freeze([...path, subcommand.name]) },
        program,
        provided,
        omitted,
      );
    }),
  );
}

async function loadFacts(
  { declaration, path }: Mounted,
  isRoot: boolean,
  provided: Provided,
  { program, failures }: { program: string; failures: unknown[] },
): Promise<HelpFacts> {
  const { name, description, consider, aliases } = declaration;

  if (declaration.kind === "forwarding") {
    return freeze({
      ...(description !== undefined && { description }),
      ...(consider !== undefined && { consider }),
      aliases,
      arguments: freeze([]),
      options: freeze([]),
      subcommands: freeze([]),
    });
  }

  const layer = {
    path,
    program,
    name,
  };

  const [options, choices, after] = await Promise.all([
    Promise.all(
      declaration.options.map(async (entry) => {
        return isFunction(entry)
          ? ((await loadHelpLayer(entry, layer, "options", failures)) ?? [])
          : [entry];
      }),
    ),
    Promise.all(
      declaration.arguments.map((argument) => {
        return isFunction(argument.choices)
          ? loadHelpLayer(argument.choices, layer, "choices", failures)
          : argument.choices;
      }),
    ),
    isFunction(declaration.help.after)
      ? loadHelpLayer(declaration.help.after, layer, "help", failures)
      : declaration.help.after,
  ]);

  return freeze({
    ...(description !== undefined && { description }),
    ...(consider !== undefined && { consider }),
    aliases,
    arguments: freeze(
      declaration.arguments.map((argument, index): HelpArgument => {
        const listed = choices[index];

        return freeze({
          usage: describeArgumentUsage(argument),
          ...(argument.description !== undefined && {
            description: argument.description,
          }),
          optional: argument.optional,
          variadic: argument.variadic,
          ...(argument.separator !== undefined && {
            separator: argument.separator,
          }),
          ...(isArray(listed) && { choices: listed }),
        });
      }),
    ),
    options: freeze(options.flat().map(describeHelpOption)),
    subcommands: freeze([
      ...(provided.get(declaration) ?? []).map((subcommand) => {
        return subcommand.name;
      }),
      ...(isRoot ? [helpCommandName] : []),
    ]),
    ...(after !== undefined && { after }),
  });
}

function readKind({ declaration }: Mounted): HelpListing["kind"] {
  if (declaration.kind === "forwarding") {
    return "forwarding";
  }

  return declaration.subcommands.length > 0 ? "group" : "command";
}

/**
 * Without plumbing, `provided` keeping only the subcommands that are not plumbing.
 *
 * @pure
 */
function dropPlumbing(provided: Provided): Provided {
  return new Map(
    [...provided].map(([group, subcommands]) => {
      return [
        group,
        subcommands.filter((subcommand) => {
          return !subcommand.plumbing;
        }),
      ];
    }),
  );
}

/**
 * Describes the contract of every command under `declaration` at `path`, loading
 * their sources and layers but no action; nexus's `help` command lists last at
 * the program's root. Plumbing commands below a target that is not plumbing list
 * only with `listPlumbing`.
 *
 * @throws {TypeError} When two sources of a group that load provide one name,
 * the later not shadowable, or one source provides a name twice.
 */
export async function describeHelp(
  program: ProgramDeclaration,
  {
    path,
    declaration,
    plumbing = declaration.plumbing,
  }: {
    path: CommandPath;
    declaration: CommandDeclaration;
    /**
     * Whether the target is plumbing, declared so or below a plumbing command.
     */
    plumbing?: boolean;
  },
  { listPlumbing = false }: { listPlumbing?: boolean } = {},
): Promise<HelpDescription> {
  const isRoot = path.length === 0 && isFoldable(declaration);
  const loaded = new Map<CommandDeclaration, readonly CommandDeclaration[]>();
  const unavailable: HelpUnavailable[] = [];
  const failures: unknown[] = [];

  await loadGroups(
    createCommandLookup(),
    { declaration, path },
    program,
    loaded,
    { unavailable, failures },
  );

  const provided = listPlumbing || plumbing ? loaded : dropPlumbing(loaded);

  const listings = await Promise.all(
    collectListings(
      {
        declaration,
        path,
        plumbing,
      },
      provided,
    ).map(async (members): Promise<HelpListing> => {
      const [first] = members;

      if (first === undefined) {
        throw new Error("A help listing holds no command");
      }

      const all = await Promise.all(
        members.map((member) => {
          return loadFacts(
            member,
            isRoot && member.path.length === 0,
            provided,
            { program: program.root.name, failures },
          );
        }),
      );

      const paths = freeze(
        members.map((member) => {
          return member.path;
        }),
      );

      return freeze({
        paths,
        kind: readKind(first),
        usage: describeCommandUsage(first.declaration),
        chainable: (
          first.declaration.kind === "parsing" && first.declaration.chainable
        ),
        plumbing: first.plumbing,
        ...splitHelpFacts(paths, all),
      });
    }),
  );

  const contract = freeze({
    program: program.root.name,
    runOptions: freeze([
      ...createRunOptions(keys(program.scenarios)).map(describeHelpOption),
      ...reservedHelpOptions,
      ...(program.root.kind === "parsing" && program.root.version !== undefined
        ? [versionHelpOption]
        : []),
    ]),
    listings: freeze([
      ...listings,
      ...(isRoot
        ? [
            freeze({
              ...helpCommandFacts,
              paths: freeze([freeze([helpCommandName])]),
              kind: "command" as const,
              usage: "[path...]",
              chainable: false,
              plumbing: false,
              mounts: freeze([]),
            }),
          ]
        : []),
    ]),
  });

  return freeze({
    contract,
    unavailable: freeze(unavailable),
    failures: freeze([...new Set(failures)]),
  });
}
