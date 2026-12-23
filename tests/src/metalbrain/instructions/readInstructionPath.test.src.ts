import { expect, test } from "vitest";

import { readInstructionPath } from "#metalbrain/instructions";

test.each([
  ["@auaust/engrenage/metalbrain/rules/structure.md", "rules/structure"],
  ["@auaust/metalbrain/metalbrain/rules/structure.md", "rules/structure"],
  ["metalbrain/metalbrain/skills/walking/stops.md", "skills/walking/stops"],
  ["./snippets/metalbrain/rules/structure.md", undefined],
])("reads the path %s names", (reference, path) => {
  expect(readInstructionPath(reference)).toBe(path);
});
