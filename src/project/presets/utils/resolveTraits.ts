import { includes } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { traits } from "#project/presets/constants.ts";
import type { ResolvedTraitAdjustments } from "#project/presets/types/ResolvedTraitAdjustments.ts";
import type { ResolvedTraits } from "#project/presets/types/ResolvedTraits.ts";
import type { Trait } from "#project/presets/types/Trait.ts";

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
