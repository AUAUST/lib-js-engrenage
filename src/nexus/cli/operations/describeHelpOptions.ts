import { describeDeclared } from "#nexus/cli/operations/describeDeclared.ts";
import { describeHelpOption } from "#nexus/cli/operations/describeHelpOption.ts";
import type {
  HelpOption,
  HelpReading,
  OptionDeclaration,
} from "#nexus/cli/types";

/**
 * What help states of `options`, their texts and choices loaded.
 */
export function describeHelpOptions(
  options: readonly OptionDeclaration[],
  reading: HelpReading,
): Promise<HelpOption[]> {
  return Promise.all(
    options.map(async (option) => {
      return describeHelpOption(
        option,
        await describeDeclared(option, reading),
      );
    }),
  );
}
