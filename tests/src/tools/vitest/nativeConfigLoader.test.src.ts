import { afterEach, expect, test, vi } from "vitest";

import { ensureNativeConfigLoader } from "#tools/vitest/operations/ensureNativeConfigLoader";
import { resolveVitestArguments } from "#tools/vitest/operations/resolveVitestArguments";
import { resolveVitestWatchArguments } from "#tools/vitest/operations/resolveVitestWatchArguments";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("loads the Vitest config natively whenever Node strips types", () => {
  vi.stubEnv("NODE_OPTIONS", "");

  expect(resolveVitestArguments(["--", "a.test.ts"])).toEqual([
    "run",
    "--typecheck",
    "--silent=false",
    "--configLoader",
    "native",
    "--",
    "a.test.ts",
  ]);

  expect(ensureNativeConfigLoader(["run"], "strip")).toEqual([
    "run",
    "--configLoader",
    "native",
  ]);

  expect(ensureNativeConfigLoader(["run"], false)).toEqual(["run"]);
});

test("reads a leading Vitest mode as the mode, never as a file filter", () => {
  vi.stubEnv("NODE_OPTIONS", "");

  expect(resolveVitestArguments(["run", "a.test.ts"])).toEqual([
    "run",
    "a.test.ts",
    "--typecheck",
    "--silent=false",
    "--configLoader",
    "native",
  ]);

  expect(resolveVitestWatchArguments(["dev"])).toEqual([
    "watch",
    "--typecheck",
    "--silent=false",
    "--configLoader",
    "native",
  ]);

  expect(() => resolveVitestArguments(["watch"])).toThrow(/watch mode/u);
});

test("shows every test's console output unless the run sets --silent", () => {
  vi.stubEnv("NODE_OPTIONS", "");

  expect(resolveVitestArguments(["--silent=passed-only"])).toEqual([
    "run",
    "--silent=passed-only",
    "--typecheck",
    "--configLoader",
    "native",
  ]);

  const silenced = resolveVitestArguments(["--silent", "--", "a.test.ts"]);

  expect(silenced).toContain("--silent");

  expect(silenced).not.toContain("--silent=false");
});
