import { expect, test } from "vitest";

import { listCitations } from "#metalbrain/records/utils/listCitations.ts";

test("lists only path-shaped spans without a glob character, their line suffix stripped", () => {
  expect([
    ...listCitations(
      "`foo.log`, `*.md`, `src/*.ts`, `src/a.ts:12` and `.env` cite two paths.",
    ),
  ]).toEqual([
    ["src/a.ts:12", "src/a.ts"],
    [".env", ".env"],
  ]);
});
