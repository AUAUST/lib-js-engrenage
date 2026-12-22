import { freeze } from "@auaust/toolkit/object";

import { commandSource } from "#nexus/cli/operations/commandSource.ts";
import { loadDeclarations } from "#nexus/cli/operations/loadDeclarations.ts";
import { isEntry } from "#nexus/cli/utils/isEntry.ts";
import { listNames } from "#nexus/cli/utils/listNames.ts";
import type {
  CommandMemory,
  CommandSource,
  ComposedProgram,
  ExtensionDeclaration,
  OptionDeclaration,
  ParsingCommandDeclaration,
  ProgramDeclaration,
} from "#nexus/cli/types";

function toGroup({
  name,
  options,
  commands,
}: ExtensionDeclaration): ParsingCommandDeclaration {
  return freeze({
    kind: "parsing",
    name: `${name} extension`,
    aliases: freeze([]),
    annotations: freeze([]),
    arguments: freeze([]),
    options,
    subcommands: commands,
    chainable: true,
  });
}

/**
 * Records in `owners` the names `group` declares or mounts, their declarer
 * being `declarer`.
 *
 * @throws {TypeError} When another declarer holds one of them.
 * @confined
 */
function claimNames(
  owners: Map<string, string>,
  group: ParsingCommandDeclaration,
  declarer: string,
): void {
  for (const name of group.subcommands.filter(isEntry).flatMap(listNames)) {
    const owner = owners.get(name) ?? declarer;

    if (owner !== declarer) {
      throw new TypeError(
        `The ${owner} and the ${declarer} both declare the ${name} command`,
      );
    }

    owners.set(name, declarer);
  }
}

async function compose(
  program: ProgramDeclaration,
  extensions: readonly ExtensionDeclaration[],
  { reader }: CommandMemory,
): Promise<ComposedProgram> {
  const { root } = program;
  const options = new Map<OptionDeclaration, ExtensionDeclaration>();
  const triggers = new Set<OptionDeclaration>();
  const sources: CommandSource[] = [];
  const owners = new Map<string, string>();

  if (root.kind === "parsing") {
    claimNames(owners, root, `${root.name} program`);
  }

  for (const extension of extensions) {
    const group = toGroup(extension);

    const loaded = await loadDeclarations(reader, group, freeze([]));

    if (loaded.failures.options.length > 0) {
      throw loaded.failures.options[0];
    }

    for (const option of loaded.options) {
      options.set(option, extension);

      if (extension.takeOver?.options.includes(option.name)) {
        triggers.add(option);
      }
    }

    if (group.subcommands.length === 0) {
      continue;
    }

    claimNames(owners, group, group.name);

    sources.push({
      ...commandSource({ commands: group.subcommands, label: group.name }),
      reserved: true,
    });
  }

  const holdsCommands = root.kind === "parsing" && root.subcommands.length > 0;

  return {
    root: holdsCommands && sources.length > 0
      ? freeze({
          ...root,
          subcommands: freeze([...root.subcommands, ...sources]),
        })
      : root,
    options,
    triggers,
  };
}

/**
 * Adds to `program` what `extensions` declare, once for as long as `memory` lives.
 *
 * @throws {TypeError} When two extensions, or one and the program's root,
 * declare one command.
 * @throws {unknown} What an extension's options fail to load with.
 */
export function composeProgram(
  program: ProgramDeclaration,
  extensions: readonly ExtensionDeclaration[],
  memory: CommandMemory,
): Promise<ComposedProgram> {
  const composed = (
    memory.composed.get(program) ?? compose(program, extensions, memory)
  );

  memory.composed.set(program, composed);

  return composed;
}
