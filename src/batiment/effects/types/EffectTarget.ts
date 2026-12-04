import type { RankedTarget } from "#batiment/effects/types/RankedTarget.ts";
import type { StateTarget } from "#batiment/effects/types/StateTarget.ts";

/**
 * What an operation applies to: a ranked unit or member, or state.
 */
export type EffectTarget = RankedTarget | StateTarget;
