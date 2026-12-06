import { freeze } from "@auaust/toolkit/object";

import type { Loadable } from "#foundation/modules";
import type { ForwardingCommandDeclaration } from "#nexus/cli/types";

/**
 * Declares a command passing every argument after its name, options and `--help`
 * included, to the action `action` loads, as they come, such as one forwarding
 * them to another program; it takes no run options of its own.
 *
 * @pure
 */
export function forwardingCommand({
  name,
  aliases = [],
  description,
  consider,
  plumbing = false,
  action,
}: {
  /**
   * The name routing matches.
   */
  name: string;
  /**
   * Other names routing matches.
   */
  aliases?: readonly string[];
  /**
   * What help states the command does.
   */
  description?: string;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  consider?: string;
  /**
   * With `true`, the command serves other programs, like git's plumbing: help
   * lists it only on `--plumbing`.
   */
  plumbing?: boolean;
  /**
   * Loads the action, which receives every argument after the command's name.
   */
  action(): Promise<Loadable<(args: string[]) => unknown>>;
}): ForwardingCommandDeclaration {
  return freeze({
    kind: "forwarding",
    name,
    aliases: freeze([...aliases]),
    ...(description !== undefined && { description }),
    ...(consider !== undefined && { consider }),
    plumbing,
    action,
  });
}
