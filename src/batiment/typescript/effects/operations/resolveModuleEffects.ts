import { parse } from "valibot";

import { flatMap } from "@auaust/toolkit/array";
import { entries, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import {
  effectRanksSchema,
  resolveEffects,
  type EffectRanks,
  type ResolvedEffects,
} from "#batiment/effects";

const builtinPrefix = "node:";

function withBareTwins(ranks: EffectRanks): EffectRanks {
  return record([
    ...flatMap(entries(ranks), ([specifier, entry]) => {
      return startsWith(specifier, builtinPrefix)
        ? [[specifier.slice(builtinPrefix.length), entry] as const]
        : [];
    }),
    ...entries(ranks),
  ]);
}

/**
 * Resolves configured effects, `modules` ranking modules by specifier over
 * the `shipped` table, a `node:` key also ranking its bare specifier unless
 * that one is keyed too.
 *
 * @throws When `shipped` is no table of ranks, or a rank names no level.
 */
export function resolveModuleEffects({
  modules,
  shipped,
  ...effects
}: Omit<Parameters<typeof resolveEffects>[0], "ranks" | "defaults"> & {
  modules?: EffectRanks | undefined;
  shipped: unknown;
}): ResolvedEffects {
  return resolveEffects({
    ...effects,
    ranks: modules === undefined ? undefined : withBareTwins(modules),
    defaults: withBareTwins(parse(effectRanksSchema, shipped)),
  });
}
