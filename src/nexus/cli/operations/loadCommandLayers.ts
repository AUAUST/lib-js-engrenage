import { isFunction } from "@auaust/toolkit";

import { loadCommandLayer } from "#nexus/cli/operations/loadCommandLayer";
import type { CommandPath } from "#nexus/cli/types/CommandPath";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration";

/**
 * Loads the options of `declaration` at `path` and its arguments' choices, each
 * loader through `loadCommandLayer`.
 *
 * @throws {TypeError} When a loader loads no function.
 */
export async function loadCommandLayers(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
): Promise<{
  options: readonly OptionDeclaration[];
  choices: readonly (readonly string[] | undefined)[];
}> {
  const [lists, choices] = await Promise.all([
    Promise.all(
      declaration.options.map((entry) => {
        return isFunction(entry)
          ? loadCommandLayer(entry, path, declaration.name, "options")
          : [entry];
      }),
    ),
    Promise.all(
      declaration.arguments.map(({ choices }) => {
        return isFunction(choices)
          ? loadCommandLayer(choices, path, declaration.name, "choices")
          : choices;
      }),
    ),
  ]);

  return { options: lists.flat(), choices };
}
