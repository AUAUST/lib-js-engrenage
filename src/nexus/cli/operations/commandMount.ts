import { freeze } from "@auaust/toolkit/object";

import type { Loadable } from "#foundation/modules/index.ts";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { CommandMount } from "#nexus/cli/types/CommandMount.ts";

/**
 * Declares a subcommand loading its declaration only once routing matches its
 * names or its whole group loads, mounted under those names.
 *
 * @pure
 */
export function commandMount({
  name,
  aliases = [],
  origin,
  check,
  load,
}: {
  /**
   * The name routing matches before any load.
   */
  name: string;
  /**
   * Other names routing matches before any load.
   */
  aliases?: readonly string[];
  /**
   * Where the declaration loads from, named in configuration and load errors.
   */
  origin: string;
  /**
   * Resolves, before any load, to the reason the command is unavailable, or
   * `undefined` when it is available.
   */
  check?(): Promise<string | undefined>;
  /**
   * Loads the declaration once routing needs it.
   */
  load(): Promise<Loadable<CommandDeclaration>>;
}): CommandMount {
  return freeze({
    kind: "mount",
    name,
    aliases: freeze([...aliases]),
    origin,
    ...(check !== undefined && { check }),
    load,
  });
}
