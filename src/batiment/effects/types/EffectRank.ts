import type { InferOutput } from "valibot";

import type { effectRankSchema } from "#batiment/effects/config/schemas/effectRankSchema.ts";

export type EffectRank = InferOutput<typeof effectRankSchema>;
