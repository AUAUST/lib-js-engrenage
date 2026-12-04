import { isFunction } from "@auaust/toolkit";

import { loadCommandLayer } from "#nexus/cli/operations/loadCommandLayer.ts";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration.ts";

interface CommandLayers {
  readonly options: readonly OptionDeclaration[];
  readonly choices: readonly (readonly string[] | undefined)[];
  readonly failure?: { readonly error: unknown };
}

function valueOr<Value, Fallback>(
  result: PromiseSettledResult<Value>,
  fallback: Fallback,
): Value | Fallback {
  return result.status === "fulfilled" ? result.value : fallback;
}

/**
 * Loads the options of `declaration` at `path` and its arguments' choices, each
 * loader through `loadCommandLayer`; a failing loader contributes nothing, the
 * first failure in declaration order kept as `failure`, so a request for the
 * command's help still parses every other layer.
 */
export async function loadCommandLayers(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
): Promise<CommandLayers> {
  const [lists, choices] = await Promise.all([
    Promise.allSettled(
      declaration.options.map(async (entry) => {
        return isFunction(entry)
          ? loadCommandLayer(entry, path, declaration.name, "options")
          : [entry];
      }),
    ),
    Promise.allSettled(
      declaration.arguments.map(async ({ choices }) => {
        return isFunction(choices)
          ? loadCommandLayer(choices, path, declaration.name, "choices")
          : choices;
      }),
    ),
  ]);

  const failed = [...lists, ...choices].find((result) => {
    return result.status === "rejected";
  });

  return {
    options: lists.flatMap((result) => {
      return valueOr(result, []);
    }),
    choices: choices.map((result) => {
      return valueOr(result, undefined);
    }),
    ...(failed !== undefined && {
      failure: { error: failed.reason },
    }),
  };
}
