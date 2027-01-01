import { join, map } from "@auaust/toolkit/array";
import type { CheckFailure } from "@auaust/metalbrain/hosting/v1";

import { describeThrown } from "#foundation/thrown";

/**
 * What each of metalbrain's checks that failed found, under the check's name.
 */
export function formatCheckFailures(failures: readonly CheckFailure[]): string {
  return join(
    map(failures, ({ check, error }) => `${check}: ${describeThrown(error)}`),
    "\n",
  );
}
