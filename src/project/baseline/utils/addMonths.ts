import { floor } from "@auaust/toolkit/math";
import { toNumber } from "@auaust/toolkit/number";
import { padStart, split } from "@auaust/toolkit/string";

import { monthsPerYear } from "#project/baseline/constants";

// @debt the day is kept as is, so the result can be an impossible date such as 2026-02-31; it only compares correctly as a string.
/**
 * Shifts the month of a `YYYY-MM-DD` date by `months`, negative included, keeping
 * the day even when the new month lacks it.
 */
export function addMonths(date: string, months: number): string {
  const [year = 0, month = 1, day = ""] = split(date, "-");

  const index = toNumber(year) * monthsPerYear + toNumber(month) - 1 + months;

  const newYear = padStart(String(floor(index / monthsPerYear)), 4, "0");

  const newMonth = padStart(String((index % monthsPerYear) + 1), 2, "0");

  return `${newYear}-${newMonth}-${day}`;
}
