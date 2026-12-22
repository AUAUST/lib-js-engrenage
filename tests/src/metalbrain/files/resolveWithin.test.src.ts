import { expect, test } from "vitest";

import { resolveWithin } from "#metalbrain/files";

test("resolves paths inside the base and refuses those escaping it", () => {
  expect(resolveWithin("/stats", "session", "..run")).toBe(
    "/stats/session/..run",
  );

  expect(() => {
    return resolveWithin("/stats", "..", "other");
  }).toThrow("escapes /stats");
});
