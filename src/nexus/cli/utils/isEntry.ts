import { get } from "@auaust/toolkit/object";

import { isCommand } from "#nexus/cli/utils/isCommand.ts";
import type { CommandEntry } from "#nexus/cli/types";

/**
 * Whether `value` is a command or a mount, whichever copy of the library
 * declared it.
 *
 * @pure
 */
export function isEntry(value: unknown): value is CommandEntry {
  return isCommand(value) || get(value, "kind") === "mount";
}
