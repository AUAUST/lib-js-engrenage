import type { InferOutput } from "valibot";

import type { effectLevelSchema } from "#batiment/effects/config/schemas/effectLevelSchema.ts";

export type EffectLevel = InferOutput<typeof effectLevelSchema>;
