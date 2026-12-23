import type { EffectHint } from "#batiment/typescript/effects/types/EffectHint.ts";
import type { RankedUnit } from "#batiment/typescript/effects/types/RankedUnit.ts";

/**
 * A ranked unit as an access to `binding` charges it, `hint` naming why lint
 * cannot prove that charge, `undefined` when the code proves it.
 */
export interface HintedUnit extends RankedUnit {
  binding: string;
  hint: EffectHint | undefined;
}
