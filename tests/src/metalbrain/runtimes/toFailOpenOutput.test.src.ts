import { expect, test } from "vitest";

import { toFailOpenOutput } from "#metalbrain/claude/hooks";

test("shows the fields of a thrown plain object", () => {
  expect(
    toFailOpenOutput(["metalbrain", "hook"], { code: "ENOENT" }).systemMessage,
  ).toBe(
    "metalbrain hook did not run, so its checks are off: { code: 'ENOENT' }",
  );
});
