import { boolean, optional } from "valibot";

import { validate } from "#foundation/options/index.ts";
import type { SyncOption } from "#project/sync/types/SyncOption.ts";
import type { SyncTargetFlags } from "#project/sync/types/SyncTargetFlags.ts";

export function readSyncFlags(
  options: readonly SyncOption[],
  values: Readonly<Record<string, unknown>>,
): SyncTargetFlags {
  const flags: Record<string, Record<string, boolean>> = {};

  for (const { target, flag, name } of options) {
    const value = validate(optional(boolean()), values[name], `--${name}`);

    if (value !== undefined) {
      flags[target] = {
        ...flags[target],
        [flag]: value,
      };
    }
  }

  return flags;
}
