import { includes, last, sort } from "@auaust/toolkit/array";
import type { Maybe } from "@auaust/toolkit/types";

export function mergeCompatDates(
  dates: readonly Maybe<string>[],
): Maybe<string> | undefined {
  if (includes(dates, null)) {
    return null;
  }

  return dates.length === 0 ? undefined : last(sort([...dates] as string[]));
}
