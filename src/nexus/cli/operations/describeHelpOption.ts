import { defined, freeze } from "@auaust/toolkit/object";

import { describeOptionFlags } from "#nexus/cli/operations/describeOptionFlags.ts";
import type { HelpOption, OptionDeclaration } from "#nexus/cli/types";

/**
 * What help states of an option.
 *
 * @pure
 */
export function describeHelpOption(option: OptionDeclaration): HelpOption {
  const shown = option.default !== undefined && option.default !== false;

  return freeze({
    flags: describeOptionFlags(option),
    ...defined({ description: option.description }),
    required: option.required,
    multiple: option.multiple,
    ...defined({ separator: option.separator }),
    ...(shown && { default: JSON.stringify(option.default) }),
    ...defined({ choices: option.choices }),
    conflicts: freeze(
      option.conflicts.map((name) => {
        return `--${name}`;
      }),
    ),
  });
}
