import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { engrenageInstructions } from "#tools/metalbrain/constants";

const directory = fileURLToPath(
  new URL("../../../../data/metalbrain", import.meta.url),
);

const contributed = new Set(
  engrenageInstructions.map(({ kind, name }) => {
    return `${kind}s/${name}.md`;
  }),
);

const hostName = /engrenage|batiment|auaust(?!\/metalbrain\/)/iu;

const hostRules = [...contributed].filter((file) => file.startsWith("rules/"));

function namesHost(line: string) {
  return hostName.test(line) || hostRules.some((rule) => line.includes(rule));
}

describe("metalbrain's texts", () => {
  test("name no rule, command or package of its host", async () => {
    const shipped = await readdir(directory, { recursive: true });

    const files = shipped.filter((file) => {
      return file.endsWith(".md") && !contributed.has(file);
    });

    expect(files).not.toHaveLength(0);

    const naming = await Promise.all(
      files.map(async (file) => {
        const content = await readFile(join(directory, file), "utf-8");

        const lines = content.split("\n").filter(namesHost);

        return lines.map((line) => `${file}: ${line}`);
      }),
    );

    expect(naming.flat()).toEqual([]);
  });
});

test("engrenage's own texts write its commands in their runnable pnpm form", async () => {
  const naming = await Promise.all(
    [...contributed].map(async (file) => {
      const content = await readFile(join(directory, file), "utf-8");

      return [...content.matchAll(/(?<!pnpm )`engrenage [a-z]/gu)].map(
        ([command]) => `${file}: ${command}`,
      );
    }),
  );

  expect(naming).not.toHaveLength(0);
  expect(naming.flat()).toEqual([]);
});
