import type { ArgumentDeclaration } from "#nexus/cli/types/ArgumentDeclaration.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";

/**
 * The choices of a command's options and arguments, once loaded.
 */
export type LoadedChoices = ReadonlyMap<
  OptionDeclaration | ArgumentDeclaration,
  readonly string[] | undefined
>;
