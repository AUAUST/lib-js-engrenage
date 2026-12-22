import { isArray } from "@auaust/toolkit";
import { defined, freeze } from "@auaust/toolkit/object";

import { deferRejections } from "#nexus/cli/utils/deferRejections.ts";
import type {
  CommandEntry,
  CommandSource,
  ExtensionDeclaration,
  ExtensionTakeOver,
  OptionDeclaration,
  Source,
} from "#nexus/cli/types";

type Input<T> = Source<T> | readonly Source<T>[];

function toSources<T>(input: Input<T>): readonly Source<T>[];
function toSources(input: unknown): readonly unknown[] {
  return deferRejections(freeze(isArray(input) ? [...input] : [input]));
}

/**
 * Declares an extension of a run: options every command accepts, commands its
 * root group holds, and an engine taking the run over once triggered.
 *
 * @confined
 */
export function extension({
  name,
  options = [],
  commands = [],
  takeOver,
}: {
  /**
   * Names it in configuration errors and in the annotations it reads.
   */
  name: string;
  /**
   * Accepted by every command but a forwarding one.
   */
  options?: Input<OptionDeclaration>;
  /**
   * Held by the program's root when it is a group, before a shadowable source's.
   */
  commands?: Input<CommandEntry | CommandSource>;
  /**
   * What answers a run instead of its command, and when.
   */
  takeOver?: ExtensionTakeOver;
}): ExtensionDeclaration {
  return freeze({
    kind: "extension",
    name,
    options: toSources(options),
    commands: toSources(commands),
    ...(takeOver !== undefined && {
      takeOver: freeze(
        defined({ ...takeOver, engine: deferRejections(takeOver.engine) }),
      ),
    }),
  });
}
