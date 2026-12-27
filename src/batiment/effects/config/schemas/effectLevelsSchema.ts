import { array, check, pipe } from "valibot";

import { isString } from "@auaust/toolkit";
import { every, indexOf, join, map } from "@auaust/toolkit/array";

import { effectLevelSchema } from "#batiment/effects/config/schemas/effectLevelSchema.ts";
import { defaultEffectLevels } from "#batiment/effects/constants";
import type { EffectLevel } from "#batiment/effects/types";

function nameOf(level: EffectLevel): string {
  return isString(level) ? level : level.name;
}

function keepsDefaultLevels(levels: EffectLevel[]): boolean {
  const names = map(levels, nameOf);

  const positions = map(defaultEffectLevels, (level) => indexOf(names, level));

  return every(positions, (position, index) => {
    return position > (positions[index - 1] ?? -1);
  });
}

function namesLevelsOnce(levels: EffectLevel[]): boolean {
  return new Set(map(levels, nameOf)).size === levels.length;
}

export const effectLevelsSchema = pipe(
  array(effectLevelSchema),
  check(
    keepsDefaultLevels,
    `The effect levels must contain ${join(defaultEffectLevels, ", ")} in that order`,
  ),
  check(namesLevelsOnce, "The effect levels must name each level once"),
);
