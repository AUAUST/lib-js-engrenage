import { array, is, object, optional, string, union } from "valibot";

import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, record } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { listEnvironmentEntries } from "#project/environments/operations/listEnvironmentEntries.ts";
import { getOptionsKey } from "#project/environments/utils/getOptionsKey.ts";
import { readInputDirs } from "#project/environments/utils/readInputDirs.ts";
import type { EnvironmentClaim } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";
import type { Directories } from "#types";

const adjustedItems = optional(union([string(), array(string())]));

const adjustedDirs = object({
  dirs: object({ prepend: adjustedItems, append: adjustedItems }),
});

function readAdjustedDirs(input: unknown): Directories {
  if (!is(adjustedDirs, input)) {
    return [];
  }

  const { prepend = [], append = [] } = input.dirs;

  return flat([prepend, append]);
}

export const environmentClaimsSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<Readonly<Record<string, EnvironmentClaim>>> {
    const environments = await listEnvironmentEntries(config);

    const claims = await awaitAll(
      map(environments, async (environment) => {
        const { entry } = environment;

        const input = await config.input(getOptionsKey(environment));

        const dirs = readInputDirs(input);

        const claim: EnvironmentClaim = freeze({
          owns: entry.owns ?? [],
          dirs,
          named: dirs ?? readAdjustedDirs(input),
        });

        return [entry.name, claim] as const;
      }),
    );

    return freeze(record(claims));
  },
});
