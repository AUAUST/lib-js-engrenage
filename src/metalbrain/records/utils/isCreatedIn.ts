import type { RecordPeriod } from "#metalbrain/records/types";

/**
 * Whether an entry's `created` falls within `period`; an entry lacking a readable
 * `created` falls within an open period only.
 */
export function isCreatedIn(
  created: string | undefined,
  { since, until }: RecordPeriod,
): boolean {
  if (since == null && until == null) {
    return true;
  }

  const time = created == null ? Number.NaN : Date.parse(created);

  if (Number.isNaN(time)) {
    return false;
  }

  return (
    (since == null || time >= since.getTime()) &&
    (until == null || time <= until.getTime())
  );
}
