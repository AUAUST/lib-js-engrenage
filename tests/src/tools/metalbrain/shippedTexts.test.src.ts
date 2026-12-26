import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { engrenageInstructions } from "#tools/metalbrain/constants";

const directory = fileURLToPath(
  new URL("../../../../data/metalbrain", import.meta.url),
);

const contributed = engrenageInstructions.map(({ kind, name }) => {
  return `${kind}s/${name}.md`;
});

test("engrenage's own texts write its commands in their runnable pnpm form", async () => {
  const naming = await Promise.all(
    contributed.map(async (file) => {
      const content = await readFile(join(directory, file), "utf-8");

      return [...content.matchAll(/(?<!pnpm )`engrenage [a-z]/gu)].map(
        ([command]) => `${file}: ${command}`,
      );
    }),
  );

  expect(naming).not.toHaveLength(0);
  expect(naming.flat()).toEqual([]);
});
