import { declareSection } from "#foundation/options";
import { traitsSchema } from "#project/presets/config/schemas/traitsSchema.ts";
import type { ResolvedTraitAdjustments } from "#project/presets/types/ResolvedTraitAdjustments.ts";

export const traitAdjustmentsSection = declareSection({
  declaration: traitsSchema,
  resolve(input): ResolvedTraitAdjustments {
    return traitsSchema.resolve(input, undefined, "traits");
  },
});
