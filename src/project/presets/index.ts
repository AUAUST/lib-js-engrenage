export { readPreferredEntry } from "#project/presets/utils/readPreferredEntry.ts";
export { resolveTraits } from "#project/presets/utils/resolveTraits.ts";

// @barrel types
export type * from "#project/presets/types/ResolvedTraitAdjustments.ts";
export type * from "#project/presets/types/ResolvedTraits.ts";
export type * from "#project/presets/types/Trait.ts";
export type * from "#project/presets/types/TraitsInput.ts";
// @end

// @barrel ports
export type * from "#project/presets/ports/PresetEntry.ts";
// @end

// @barrel config/schemas
export { presetNameSchema } from "#project/presets/config/schemas/presetNameSchema.ts";
export { presetSchema } from "#project/presets/config/schemas/presetSchema.ts";
export { traitsSchema } from "#project/presets/config/schemas/traitsSchema.ts";
// @end

// @barrel config/sections
export { presetSection } from "#project/presets/config/sections/presetSection.ts";
export { traitAdjustmentsSection } from "#project/presets/config/sections/traitAdjustmentsSection.ts";
export { traitsSection } from "#project/presets/config/sections/traitsSection.ts";
// @end
