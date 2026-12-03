import { isFunction } from "@auaust/toolkit";

import { loadCommandLayer } from "#nexus/cli/operations/loadCommandLayer";
import type { CommandPath } from "#nexus/cli/types/CommandPath";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration";

interface CommandLayers {
  readonly options: readonly OptionDeclaration[];
  readonly choices: readonly (readonly string[] | undefined)[];
}

async function loadAll(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
): Promise<CommandLayers> {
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

/**
 * Loads the options of `declaration` at `path` and its arguments' choices, each
 * loader through `loadCommandLayer`; when one fails, keeps the declared ones
 * with its error as `failure`, so a request for the command's help still parses.
 */
export async function loadCommandLayers(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
): Promise<CommandLayers & { readonly failure?: { readonly error: unknown } }> {
  try {
    return await loadAll(declaration, path);
  } catch (error) {
    return {
      options: declaration.options.flatMap((entry) => {
        return isFunction(entry) ? [] : [entry];
      }),
      choices: declaration.arguments.map(({ choices }) => {
        return isFunction(choices) ? undefined : choices;
      }),
      failure: { error },
    };
  }
}
