import { describeDeclared } from "#nexus/program-extensions/help/operations/describeDeclared.ts";
import { describeHelpOption } from "#nexus/program-extensions/help/operations/describeHelpOption.ts";
import type { OptionDeclaration } from "#nexus/cli";
import type {
  HelpOption,
  HelpReading,
} from "#nexus/program-extensions/help/types";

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
