import { isString } from "@auaust/toolkit";
import { assemble, join } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { noFallback } from "#batiment/effects/constants";
import { rankMember } from "#batiment/effects/utils/rankMember.ts";
import type {
  EffectGlobal,
  EffectGlobals,
  MemberRank,
  ResolvedEffects,
} from "#batiment/effects/types";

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

  return rankMember(
    effects,
    entry.unit,
    assemble(split(entry.member, "."), rest),
  );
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
    const key = join(path.slice(0, length), ".");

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
