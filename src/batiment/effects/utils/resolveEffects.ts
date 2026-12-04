import { isString } from "@auaust/toolkit";
import {
  entries,
  freeze,
  getOwn,
  record,
  values,
} from "@auaust/toolkit/object";

import {
  defaultEffectLevels,
  effectLevelPurposes,
} from "#batiment/effects/constants.ts";
import type { EffectGlobals } from "#batiment/effects/types/EffectGlobals.ts";
import type { EffectLevel } from "#batiment/effects/types/EffectLevel.ts";
import type { EffectRank } from "#batiment/effects/types/EffectRank.ts";
import type { EffectRanks } from "#batiment/effects/types/EffectRanks.ts";
import type { ResolvedEffects } from "#batiment/effects/types/ResolvedEffects.ts";

function describeLevel(level: EffectLevel): readonly [string, string] {
  if (!isString(level)) {
    return [level.name, level.purpose];
  }

  const purpose = getOwn(effectLevelPurposes, level);

  if (purpose === undefined) {
    throw new Error(
      `The effect level ${level} is not one of ${defaultEffectLevels.join(", ")}, so it needs a purpose`,
    );
  }

  return [level, purpose];
}

/**
 * Resolves the configured effect levels, unit ranks over the `defaults` ranks,
 * and global ranks, checking every level they state against the scale once.
 */
export function resolveEffects({
  levels: declared = defaultEffectLevels,
  ranks,
  defaults,
  globals = {},
  fallback: { project, packages } = {},
}: {
  levels?: readonly EffectLevel[] | undefined;
  ranks?: EffectRanks | undefined;
  defaults?: EffectRanks | undefined;
  globals?: EffectGlobals | undefined;
  fallback?:
    | {
        project?: string | undefined;
        packages?: string | undefined;
      }
    | undefined;
}): ResolvedEffects {
  const described = declared.map(describeLevel);
  const purposes = record(described);
  const levels = described.map(([name]) => name);

  const sources = [ranks, defaults].filter((source) => {
    return source !== undefined;
  });

  function assertLevel(level: string, subject: string) {
    if (!levels.includes(level)) {
      throw new Error(
        `${subject} is ranked ${level}, which is not one of the effect levels ${levels.join(", ")}`,
      );
    }
  }

  function assertRank(rank: EffectRank, kind: string, pattern: string) {
    if (isString(rank)) {
      return void assertLevel(rank, `The ${kind} ${pattern}`);
    }

    assertLevel(rank.level, `The ${kind} ${pattern}`);

    if (rank.evaluation !== undefined) {
      assertLevel(rank.evaluation, `The evaluation of ${pattern}`);
    }

    for (const level of values(rank.symbols ?? {})) {
      assertLevel(level, `A symbol of ${pattern}`);
    }
  }

  if (project !== undefined) {
    assertLevel(project, "The project fallback");
  }

  if (packages !== undefined) {
    assertLevel(packages, "The packages fallback");
  }

  for (const source of sources) {
    for (const [pattern, rank] of entries(source)) {
      assertRank(rank, "unit", pattern);
    }
  }

  for (const [name, rank] of entries(globals)) {
    if (isString(rank) || !("unit" in rank)) {
      assertRank(rank, "global", name);
    }
  }

  return freeze({
    levels: freeze(levels),
    purposes: freeze(purposes),
    ranks: freeze(sources),
    globals: freeze(globals),
    fallback: freeze({ project, packages }),
  });
}
