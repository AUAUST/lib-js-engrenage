import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { limitsSchema } from "#project/limits/config/schemas/limitsSchema.ts";

export const limitsSection = declareSection({
  declaration: limitsSchema,
  resolve(_input, _config, reading): OutputOf<typeof limitsSchema> {
    return reading.resolve(undefined);
  },
});
