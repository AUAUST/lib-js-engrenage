import { describe, expect, test } from "vitest";

import { matchSubpathPattern } from "#foundation/modules";

describe("matchSubpathPattern", () => {
  test.each([
    {
      pattern: "#a",
      specifier: "#a",
      captured: "",
    },
    {
      pattern: "#a/*.js",
      specifier: "#a/b/c.js",
      captured: "b/c",
    },
    {
      pattern: "#aba*aba",
      specifier: "#ababa",
      captured: undefined,
    },
  ])(
    "captures $captured from $specifier under $pattern",
    ({ pattern, specifier, captured }) => {
      expect(matchSubpathPattern(pattern, specifier)).toBe(captured);
    },
  );

  test("matches nothing under a key holding several `*`, as Node", () => {
    expect(matchSubpathPattern("#a/*/*", "#a/b/*")).toBeUndefined();
    expect(matchSubpathPattern("#a/*/*", "#a/b/c")).toBeUndefined();
  });
});
