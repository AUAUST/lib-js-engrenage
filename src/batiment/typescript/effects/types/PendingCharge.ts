import type { EffectCharge } from "#batiment/typescript/effects/types/EffectCharge.ts";

/**
 * A charge collected before the position running it is known.
 */
export type PendingCharge = Omit<
  EffectCharge,
  "position" | "through" | "declared"
>;
