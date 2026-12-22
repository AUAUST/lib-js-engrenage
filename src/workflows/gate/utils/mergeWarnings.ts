import type { GateEntry } from "#workflows/gate/types";

/**
 * The `earlier` warnings `current` does not repeat, then `current`.
 */
export function mergeWarnings(
  earlier: readonly GateEntry[],
  current: readonly GateEntry[],
): readonly GateEntry[] {
  const kept = earlier.filter((warning) => {
    return !current.some(({ step, output }) => {
      return step === warning.step && output === warning.output;
    });
  });

  return [...kept, ...current];
}
