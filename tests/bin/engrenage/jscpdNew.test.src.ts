import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createSyncedRepository } from "#tests/helpers/createSyncedRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runDefinition } from "#tests/helpers/runDefinition.ts";

import engrenage from "#bin/engrenage";

function createRanking(
  [name, items, item, ranked, limit]: readonly string[],
  [factor, start]: readonly number[],
  initial = "[]",
): string {
  return `export function ${name}(${items}: number[], ${limit}: number): number[] {
  const ${ranked} = ${initial};

  for (const ${item} of ${items}) {
    if (${item} > ${limit}) {
      ${ranked}.push(${item} * ${factor});
    } else {
      ${ranked}.push(${item} - ${limit});
    }
  }

  ${ranked}.sort((left, right) => right - left);

  return ${ranked}.slice(${start}, ${limit});
}
`;
}

async function createRepository(): Promise<void> {
  const { project, commit } = await createSyncedRepository(
    {
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: { jscpd: "*" },
      }),
      "engrenage.config.ts": "export default {};\n",
      "src/scores.ts": createRanking(
        ["rankScores", "scores", "score", "ranked", "limit"],
        [2, 0],
      ),
      "src/prices.ts": createRanking(
        ["rankPrices", "prices", "price", "sorted", "cap"],
        [2, 0],
      ),
    },
    ["jscpd"],
  );

  project.write(
    "src/ages.ts",
    createRanking(["rankAges", "ages", "age", "ordered", "count"], [2, 0]),
  );

  project.write(
    "src/weights.ts",
    createRanking(
      ["pickWeights", "weights", "weight", "picked", "bound"],
      [5, 1],
      "[bound]",
    ),
  );

  commit("clones");

  mockCwd(project.root);
}

async function listClones(...options: string[]): Promise<string> {
  const {
    messages,
  } = await runDefinition(engrenage, "jscpd:new", "HEAD~1", ...options);

  return join(
    map(messages, ({ text }) => text),
    "\n",
  );
}

describe(
  "engrenage jscpd:new",
  { timeout: measuredTimeout({ secondsAlone: 3 }) },
  () => {
    test("lists a clone differing only in local names, not with --no-renamed", async () => {
      await createRepository();

      expect(await listClones()).toMatch(
        /src\/ages\.ts:1-15 ~ \S+ \(renamed\)/,
      );

      expect(await listClones("--no-renamed")).not.toMatch(/\(renamed\)/);
    });

    test("lists a function of near-miss structure as ast, not with --no-ast", async () => {
      await createRepository();

      expect(await listClones()).toMatch(/src\/weights\.ts:1-15 \(ast\)/);

      expect(await listClones("--no-ast")).not.toMatch(/weights\.ts/);
    });

    test("leaves out a renamed clone predating the ref", async () => {
      await createRepository();

      expect(await listClones()).not.toMatch(
        /prices\.ts:1-15 ~ src\/scores\.ts/,
      );
    });
  },
);
