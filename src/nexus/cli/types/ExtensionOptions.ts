import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { Source } from "#nexus/cli/types/Source.ts";
import type { Output } from "#nexus/scenarios";

/**
 * A source of an extension's options, a function given directly receiving the
 * scenarios the run may print for.
 */
export type ExtensionOptions =
  | Exclude<Source<OptionDeclaration>, () => unknown>
  | ((
      output: Pick<Output, "scenarios">,
    ) => ReturnType<Extract<Source<OptionDeclaration>, () => unknown>>);
