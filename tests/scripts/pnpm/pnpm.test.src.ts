import { afterEach, describe, expect, test, vi } from "vitest";

import { captureAction } from "@auaust/extendo/testing";
import { map } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { readSharedPnpmRange } from "#project/package/utils/readSharedPnpmRange.ts";
import { resolveLatestPnpm } from "#tools/pnpm/operations/resolveLatestPnpm.ts";

import checkPnpm from "#scripts/pnpm/actions/pnpm.ts";

vi.mock("#tools/pnpm/operations/resolveLatestPnpm.ts");

afterEach(() => {
  vi.restoreAllMocks();
});

function bump(part: "major" | "minor" | "patch", by = 1): string {
  const [
    major = 0,
    minor = 0,
    patch = 0,
  ] = map(split(readSharedPnpmRange().floor, "."), Number);

  if (part === "major") {
    return `${major + by}.0.0`;
  }

  return part === "minor"
    ? `${major}.${minor + by}.0`
    : `${major}.${minor}.${patch + by}`;
}

describe("pnpm", () => {
  test.each([
    ["patch", bump("patch"), "info", false],
    ["minor", bump("minor"), "warn", false],
    ["major", bump("major"), "warn", false],
    ["two majors", bump("major", 2), "error", true],
  ] as const)(
    "logs a newest pnpm one %s ahead as %s",
    async (_gap, newest, level, fails) => {
      vi.mocked(resolveLatestPnpm).mockResolvedValue(newest);

      const { reports, exitCode } = await captureAction(
        () => {
          return checkPnpm({ check: true });
        },
        [],
        { verbosity: "verbose" },
      );

      expect(map(reports, ({ kind }) => kind)).toStrictEqual([level]);
      expect(exitCode).toBe(fails ? 1 : 0);
    },
  );
});
