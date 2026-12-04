import { includes } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { traits } from "#project/presets/constants.ts";
import type {
  ResolvedTraitAdjustments,
  ResolvedTraits,
  Trait,
} from "#project/presets/types";

export function resolveTraits(
  bundled: readonly Trait[],
  { enable, disable }: ResolvedTraitAdjustments,
): ResolvedTraits {
  const resolved = {} as Record<Trait, boolean>;

  for (const trait of traits) {
    resolved[trait] = (
      includes(enable, trait) ||
      (includes(bundled, trait) && !includes(disable, trait))
    );
  }

  return freeze(resolved);
}
