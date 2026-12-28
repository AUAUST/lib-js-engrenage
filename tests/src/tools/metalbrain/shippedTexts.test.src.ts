import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { agentContributions } from "#tools/metalbrain/agents/constants";

const directory = fileURLToPath(
  new URL("../../../../data/metalbrain", import.meta.url),
);

const contributed = map(
  agentContributions.instructions.entries,
  ({ body }) => `${body.text}.md`,
);

test("engrenage's own texts write its commands in their runnable pnpm form", async () => {
  const naming = await awaitAll(
    map(contributed, async (file) => {
      const content = await readFile(join(directory, file), "utf-8");

      return map(
        [...content.matchAll(/(?<!pnpm )`engrenage [a-z]/gu)],
        ([command]) => `${file}: ${command}`,
      );
    }),
  );

  expect(naming).not.toHaveLength(0);
  expect(flat(naming)).toEqual([]);
});
