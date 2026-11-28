import type { EffectFallback } from "#batiment/effects/types/EffectFallback";
import type { EffectGlobals } from "#batiment/effects/types/EffectGlobals";
import type { EffectRanks } from "#batiment/effects/types/EffectRanks";

export interface ResolvedEffects {
  readonly levels: readonly string[];
  readonly purposes: Readonly<Record<string, string>>;
  readonly ranks: readonly EffectRanks[];
  readonly globals: EffectGlobals;
  readonly fallback: EffectFallback;
}
