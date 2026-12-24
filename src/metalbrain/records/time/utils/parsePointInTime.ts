const unitMilliseconds: Readonly<Record<string, number>> = {
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
};

const duration = /^(\d+)([dhw])$/u;

const isoTime = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/u;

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

  const [, day] = isoTime.exec(text) ?? [];
  const time = Date.parse(text);

  if (
    day === undefined ||
    Number.isNaN(time) ||
    !new Date(day).toISOString().startsWith(day)
  ) {
    return;
  }

  return new Date(time);
}
