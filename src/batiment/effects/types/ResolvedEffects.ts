import type { EffectFallback } from "#batiment/effects/types/EffectFallback.ts";
import type { EffectGlobals } from "#batiment/effects/types/EffectGlobals.ts";
import type { EffectRanks } from "#batiment/effects/types/EffectRanks.ts";

export interface ResolvedEffects {
  readonly levels: readonly string[];
  readonly purposes: Readonly<Record<string, string>>;
  readonly ranks: readonly EffectRanks[];
  readonly globals: EffectGlobals;
  readonly fallback: EffectFallback;
}
