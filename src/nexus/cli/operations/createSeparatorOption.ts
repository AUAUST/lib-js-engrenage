import { freeze } from "@auaust/toolkit/object";

import { invocationSeparator } from "#nexus/cli/constants";
import { option } from "#nexus/cli/operations/option.ts";
import type { OptionDeclaration } from "#nexus/cli/types";

/**
 * Describes the invocation separator as an option, for what lists options.
 *
 * @confined
 */
export function createSeparatorOption(): OptionDeclaration {
  return freeze({
    ...option({
      name: invocationSeparator.slice(2),
      type: "boolean",
      description: `chain another invocation as ${invocationSeparator} <command path> [arguments] [options], run in order in one process; the first failure stops the rest, earlier ones keeping their effects; write --<option>=${invocationSeparator} for the text ${invocationSeparator}`,
    }),
    multiple: true,
  });
}
