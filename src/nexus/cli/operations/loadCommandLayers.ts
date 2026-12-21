import { loadChoices } from "#nexus/cli/operations/loadChoices.ts";
import { loadDeclarations } from "#nexus/cli/operations/loadDeclarations.ts";
import { splitSettled } from "#nexus/cli/utils/splitSettled.ts";
import type { SourceReader } from "#nexus/cli/apis";
import type {
  ArgumentDeclaration,
  CommandPath,
  LoadedChoices,
  OptionDeclaration,
  ParsingCommandDeclaration,
} from "#nexus/cli/types";

interface CommandLayers {
  readonly options: readonly OptionDeclaration[];
  readonly arguments: readonly ArgumentDeclaration[];
  readonly choices: LoadedChoices;
  readonly failure?: { readonly error: unknown };
}

/**
 * Loads the options and arguments of `declaration` at `path`, and their choices;
 * a failing one contributes nothing, the first failure kept as `failure`, so a
 * request for the command's help still parses every other layer.
 */
export async function loadCommandLayers(
  declaration: ParsingCommandDeclaration,
  path: CommandPath,
  reader: SourceReader,
): Promise<CommandLayers> {
  const loaded = await loadDeclarations(reader, declaration, path);

  const choices = splitSettled(
    await Promise.allSettled(
      [...loaded.options, ...loaded.arguments].map(async (declared) => {
        return [declared, await loadChoices(reader, declared, path)] as const;
      }),
    ),
  );

  const failures = [
    ...loaded.failures.options,
    ...loaded.failures.arguments,
    ...choices.failures,
  ];

  return {
    options: loaded.options,
    arguments: loaded.arguments,
    choices: new Map(choices.values),
    ...(failures.length > 0 && {
      failure: { error: failures[0] },
    }),
  };
}
