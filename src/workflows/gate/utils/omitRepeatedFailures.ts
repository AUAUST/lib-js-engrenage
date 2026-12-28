import { filter, some } from "@auaust/toolkit/array";

import type { GateEntry } from "#workflows/gate/types";

/**
 * `failures` without those of a step that failed again in `later`, whose
 * output covers them.
 */
export function omitRepeatedFailures(
  failures: readonly GateEntry[],
  later: readonly GateEntry[],
): GateEntry[] {
  return filter(failures, ({ step }) => {
    return !some(later, (failure) => failure.step === step);
  });
}
