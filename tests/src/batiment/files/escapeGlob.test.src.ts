import { matchesGlob } from "node:path";

import { expect, test } from "vitest";

import { escapeGlob } from "#batiment/files";

test("matches an escaped path as the literal path it names", () => {
  const glob = escapeGlob("src/[id]/{a}*.ts");

  expect(matchesGlob("src/[id]/{a}*.ts", glob)).toBe(true);
  expect(matchesGlob("src/i/ax.ts", glob)).toBe(false);
});
