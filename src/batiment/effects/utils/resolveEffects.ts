import { freeze, isNotString, isString } from "@auaust/toolkit";
import { flatMap, includes, join, map } from "@auaust/toolkit/array";
import { entries, getOwn, record, values } from "@auaust/toolkit/object";

import {
  defaultEffectLevels,
  effectLevelPurposes,
} from "#batiment/effects/constants";
import type {
  EffectGlobals,
  EffectLevel,
  EffectRank,
  EffectRanks,
  ResolvedEffects,
} from "#batiment/effects/types";

function describeLevel(level: EffectLevel): readonly [string, string] {
  if (isNotString(level)) {
    return [level.name, level.purpose];
  }

  const purpose = getOwn(effectLevelPurposes, level);

  if (purpose === undefined) {
    throw new Error(
      `The effect level ${level} is not one of ${join(defaultEffectLevels, ", ")}, so it needs a purpose`,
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
  const described = map(declared, describeLevel);
  const purposes = record(described);
  const levels = map(described, ([name]) => name);

  const sources = flatMap([ranks, defaults], (source) => {
    return source === undefined ? [] : [source];
  });

  function assertLevel(level: string, subject: string) {
    if (!includes(levels, level)) {
      throw new Error(
        `${subject} is ranked ${level}, which is not one of the effect levels ${join(levels, ", ")}`,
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
