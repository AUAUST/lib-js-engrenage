import { readFile } from "node:fs/promises";

import { array, parse, record, strictObject, string } from "valibot";

import { freeze, getOwn, mapValues, values } from "@auaust/toolkit/object";

import { effectGlobalsSchema } from "#batiment/effects";
import { engrenage } from "#constants";
import { resolveDataFile } from "#foundation/data";
import { parseJson } from "#foundation/json";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";
import type { EnvironmentGlobals } from "#project/environments/types";

const hostSchema = strictObject({
  aliases: array(string()),
  globals: effectGlobalsSchema,
});

const shippedGlobalsSchema = strictObject({
  apis: record(string(), effectGlobalsSchema),
  hosts: strictObject({
    isomorphic: hostSchema,
    browser: hostSchema,
    node: hostSchema,
  }),
});

async function readShippedGlobals() {
  const file = resolveDataFile(`${engrenage}/effects/globals.json`);

  const content = await readFile(file, "utf-8");

  return parse(shippedGlobalsSchema, parseJson(content, file));
}

export const environmentGlobalsSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, EnvironmentGlobals>>> {
    const [execution, { apis, hosts }] = await Promise.all([
      config.resolve("environments.execution"),
      readShippedGlobals(),
    ]);

    return freeze(
      mapValues(execution, ({ globals: host, apis: groups }) => {
        if (host === undefined) {
          return freeze({ aliases: [], ranks: [] });
        }

        const { aliases, globals } = hosts[host];

        const reached = host === "isomorphic"
          ? groups.map((group) => getOwn(apis, group))
          : values(apis);

        return freeze({
          aliases,
          ranks: [globals, ...reached].filter((ranks) => ranks !== undefined),
        });
      }),
    );
  },
});
