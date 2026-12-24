import { describe, expect, test } from "vitest";

import { parsePointInTime } from "#metalbrain/records/time";

const now = new Date("2026-12-05T12:00:00Z");

describe("parsePointInTime", () => {
  test("reads hours, days and weeks back from now", () => {
    expect(parsePointInTime("24h", now)).toEqual(
      new Date("2026-12-04T12:00:00Z"),
    );

    expect(parsePointInTime("30d", now)).toEqual(
      new Date("2026-11-05T12:00:00Z"),
    );

    expect(parsePointInTime("2w", now)).toEqual(
      new Date("2026-11-21T12:00:00Z"),
    );
  });

  test("reads an ISO 8601 date as its UTC midnight, and a date-time with its offset", () => {
    expect(parsePointInTime("2026-11-22", now)).toEqual(
      new Date("2026-11-22T00:00:00Z"),
    );

    expect(parsePointInTime("2026-11-22T10:30:00+02:00", now)).toEqual(
      new Date("2026-11-22T08:30:00Z"),
    );
  });

  test("rejects other forms and days that do not exist", () => {
    for (const text of [
      "",
      "24",
      "1y",
      "-1d",
      "yesterday",
      "Nov 22 2026",
      "2026-02-30",
      "2026-01-01T25:00Z",
    ]) {
      expect(parsePointInTime(text, now)).toBeUndefined();
    }
  });
});
