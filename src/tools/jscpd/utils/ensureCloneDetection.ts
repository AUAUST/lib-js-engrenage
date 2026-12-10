import { includes } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { ensureAnyOf } from "#foundation/processes";
import { cloneDetection } from "#tools/jscpd/constants";

/**
 * Adds to jscpd's arguments each detection setting but the skipped ones and those
 * the arguments set already.
 */
export function ensureCloneDetection(
  args: string[],
  skipped: readonly (keyof typeof cloneDetection)[] = [],
): void {
  for (const [kind, { option, args: setting }] of entries(cloneDetection)) {
    if (!includes(skipped, kind)) {
      ensureAnyOf(args, [option], setting);
    }
  }
}
