import { filter, some } from "@auaust/toolkit/array";

import type { GateEntry } from "#workflows/gate/types";

/**
 * The `earlier` warnings `current` does not repeat, then `current`.
 */
export function mergeWarnings(
  earlier: readonly GateEntry[],
  current: readonly GateEntry[],
): readonly GateEntry[] {
  const kept = filter(earlier, (warning) => {
    return !some(current, ({ step, output }) => {
      return step === warning.step && output === warning.output;
    });
  });

  return [...kept, ...current];
}
