import { array, parse, record, string } from "valibot";

import { closedObjectSchema } from "@auaust/nexus/options";
import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, getOwn, mapValues, values } from "@auaust/toolkit/object";

import { effectGlobalsSchema } from "#batiment/effects";
import { engrenage } from "#constants";
import { readDataFile } from "#foundation/data";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";
import type { EnvironmentGlobals } from "#project/environments/types";

const hostSchema = closedObjectSchema({
  aliases: array(string()),
  globals: effectGlobalsSchema,
});

const shippedGlobalsSchema = closedObjectSchema({
  apis: record(string(), effectGlobalsSchema),
  hosts: closedObjectSchema({
    isomorphic: hostSchema,
    browser: hostSchema,
    node: hostSchema,
  }),
});

async function readShippedGlobals() {
  const globals = await readDataFile(`${engrenage}/effects/globals.json`);

  return parse(shippedGlobalsSchema, globals);
}

export const environmentGlobalsSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, EnvironmentGlobals>>> {
    const [execution, { apis, hosts }] = await awaitAll([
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
          ? map(groups, (group) => getOwn(apis, group))
          : values(apis);

        return freeze({
          aliases,
          ranks: filter([globals, ...reached], (ranks) => ranks !== undefined),
        });
      }),
    );
  },
});
