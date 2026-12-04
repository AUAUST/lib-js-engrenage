import { isString } from "@auaust/toolkit";
import { getOwn } from "@auaust/toolkit/object";

import { noFallback } from "#batiment/effects/constants.ts";
import { rankMember } from "#batiment/effects/utils/rankMember.ts";
import type { EffectGlobal } from "#batiment/effects/types/EffectGlobal.ts";
import type { EffectGlobals } from "#batiment/effects/types/EffectGlobals.ts";
import type { MemberRank } from "#batiment/effects/types/MemberRank.ts";
import type { ResolvedEffects } from "#batiment/effects/types/ResolvedEffects.ts";

function rankEntry(
  effects: ResolvedEffects,
  key: string,
  entry: EffectGlobal,
  rest: readonly string[],
): MemberRank {
  if (isString(entry) || !("unit" in entry)) {
    return rankMember(
      {
        ...effects,
        ranks: [{ [key]: entry }],
        fallback: noFallback,
      },
      key,
      rest,
    );
  }

  return rankMember(effects, entry.unit, [
    ...(entry.member === undefined ? [] : entry.member.split(".")),
    ...rest,
  ]);
}

/**
 * Ranks a path into a host-provided name by the longest `globals` key starting it,
 * the first source keying it winning; a member path key also ranks reading it.
 */
export function rankGlobal(
  effects: ResolvedEffects,
  globals: readonly EffectGlobals[],
  path: readonly string[],
): MemberRank | undefined {
  for (let length = path.length; length > 0; length -= 1) {
    const key = path.slice(0, length).join(".");

    for (const source of globals) {
      const entry = getOwn(source, key);

      if (entry === undefined) {
        continue;
      }

      const ranked = rankEntry(effects, key, entry, path.slice(length));

      return length === 1
        ? ranked
        : { level: ranked.level, member: ranked.member ?? ranked.level };
    }
  }
}
