import { defined, freeze } from "@auaust/toolkit/object";

import { deferRejections } from "#nexus/cli/utils/deferRejections.ts";
import type {
  CommandAction,
  CommandPath,
  ForwardingCommandDeclaration,
  Lazy,
} from "#nexus/cli/types";

/**
 * Declares a command passing every argument after its name, options and `--help`
 * included, to `action`, as they come, such as one forwarding them to another
 * program; it takes no run options of its own.
 *
 * @confined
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
  description?: Lazy<string, [path: CommandPath]>;
  /**
   * When to consider the command, which help prints beside its purpose.
   */
  consider?: Lazy<string, [path: CommandPath]>;
  /**
   * With `true`, the command serves other programs, like git's plumbing: help
   * lists it only on `--plumbing`.
   */
  plumbing?: boolean;
  /**
   * The action or what loads it, receiving every argument after the
   * command's name.
   */
  action: CommandAction<[args: string[]]>;
}): ForwardingCommandDeclaration {
  return freeze({
    kind: "forwarding",
    name,
    aliases: freeze([...aliases]),
    ...defined({
      description: deferRejections(description),
      consider: deferRejections(consider),
    }),
    plumbing,
    action: deferRejections(action),
  });
}
