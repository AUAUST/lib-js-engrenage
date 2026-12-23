import { isString } from "@auaust/toolkit";
import { get } from "@auaust/toolkit/object";

import type { EntryShape, ModuleEntry } from "#nexus/extensions/types";

/**
 * Whether `entry` is the one a listed package gets for its module, rather than
 * one an extension object states.
 */
export function isModuleEntry(entry: EntryShape): entry is ModuleEntry {
  return isString(get(entry, "package"));
}
