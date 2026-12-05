const unitMilliseconds: Readonly<Record<string, number>> = {
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
};

const duration = /^(\d+)([dhw])$/u;

const isoTime = /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/u;

function isExistingDay(year: string, month: string, day: string): boolean {
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

/**
 * The point in time `text` names: `<n>h`, `<n>d` or `<n>w` before `now`, or an
 * existing ISO 8601 date or date-time, read as `Date.parse` reads it.
 */
export function parsePointInTime(text: string, now: Date): Date | undefined {
  const [, count, unit] = duration.exec(text) ?? [];

  if (count !== undefined && unit !== undefined) {
    return new Date(
      now.getTime() - Number(count) * (unitMilliseconds[unit] ?? 0),
    );
  }

  const [, year, month, day] = isoTime.exec(text) ?? [];

  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    !isExistingDay(year, month, day)
  ) {
    return;
  }

  const time = Date.parse(text);

  return Number.isNaN(time) ? undefined : new Date(time);
}
