import { join } from "@auaust/toolkit/array";

import { rankUnit } from "#batiment/effects/utils/rankUnit.ts";
import type { MemberRank, ResolvedEffects } from "#batiment/effects/types";

/**
 * Ranks the member `path` of `unit` by the longest member path its ranks key
 * that starts it, else by its unit's rank.
 */
export function rankMember(
  effects: ResolvedEffects,
  unit: string,
  path: readonly string[],
): MemberRank {
  const { level, members } = rankUnit(effects, unit);

  for (let length = path.length; length > 0; length -= 1) {
    const member = members.get(join(path.slice(0, length), "."));

    if (member !== undefined) {
      return { level: member, member };
    }
  }

  return { level, member: undefined };
}
