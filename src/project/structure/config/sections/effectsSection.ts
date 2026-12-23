import { parse } from "valibot";

import { object } from "@auaust/toolkit";

import {
  effectRanksSchema,
  resolveEffects,
  type EffectRanks,
  type ResolvedEffects,
} from "#batiment/effects";
import { engrenage } from "#constants";
import { readDataFile } from "#foundation/data";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

function withBareTwins(ranks: EffectRanks): EffectRanks {
  return object.record([
    ...object.entries(ranks).flatMap(([specifier, entry]) => {
      return specifier.startsWith("node:")
        ? [[specifier.slice(5), entry] as const]
        : [];
    }),
    ...object.entries(ranks),
  ]);
}

async function readShippedRanks() {
  const ranks = await readDataFile(`${engrenage}/effects/modules.json`);

  return withBareTwins(parse(effectRanksSchema, ranks));
}

export const effectsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedEffects> {
    const [{ effects }, defaults] = await Promise.all([
      config.resolve("structure.options"),
      readShippedRanks(),
    ]);

    return resolveEffects({
      levels: effects?.levels,
      ranks: effects?.modules === undefined
        ? undefined
        : withBareTwins(effects.modules),
      defaults,
      globals: effects?.globals,
      fallback: effects?.fallback,
    });
  },
});
