import { matchesGlob } from "node:path";

import { isString } from "@auaust/toolkit";
import { entries, getOwn, keys } from "@auaust/toolkit/object";

import type { EffectRank } from "#batiment/effects/types/EffectRank.ts";
import type { EffectRanks } from "#batiment/effects/types/EffectRanks.ts";
import type { ResolvedEffects } from "#batiment/effects/types/ResolvedEffects.ts";
import type { UnitRank } from "#batiment/effects/types/UnitRank.ts";

function findRank(ranks: EffectRanks, unit: string): EffectRank | undefined {
  const exact = getOwn(ranks, unit);

  if (exact !== undefined) {
    return exact;
  }

  const pattern = keys(ranks).find((glob) => matchesGlob(unit, glob));

  return pattern === undefined ? undefined : getOwn(ranks, pattern);
}

/**
 * Ranks `unit` and each member from the first source listing it, an exact key
 * before a glob, else the `packages` fallback; it evaluates at the first stated
 * `evaluation`, else purest.
 */
export function rankUnit(
  { levels, ranks, fallback }: ResolvedEffects,
  unit: string,
): UnitRank {
  const members = new Map<string, string>();

  let level: string | undefined;
  let evaluation: string | undefined;

  for (const source of ranks) {
    const rank = findRank(source, unit);

    if (rank === undefined) {
      continue;
    }

    level ??= isString(rank) ? rank : rank.level;

    if (isString(rank)) {
      continue;
    }

    evaluation ??= rank.evaluation;

    for (const [member, memberLevel] of entries(rank.symbols ?? {})) {
      if (!members.has(member)) {
        members.set(member, memberLevel);
      }
    }
  }

  // @debt every unit nothing ranks takes the `packages` fallback, assuming a package declares each unit ranked here; a caller ranking another kind of unit must override `fallback`
  return level === undefined
    ? {
        level: fallback.packages,
        evaluation: fallback.packages,
        members,
      }
    : {
        level,
        evaluation: evaluation ?? levels[0],
        members,
      };
}
