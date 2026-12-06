import { freeze } from "@auaust/toolkit/object";

import type { Loadable } from "#foundation/modules";
import type { CommandDeclaration, CommandMount } from "#nexus/cli/types";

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
  plumbing = false,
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
   * With `true`, the command it loads is plumbing, whatever its
   * declaration states.
   */
  plumbing?: boolean;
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
    plumbing,
    ...(check !== undefined && { check }),
    load,
  });
}
