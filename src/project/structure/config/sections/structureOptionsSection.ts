import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { structureSchema } from "#project/structure/config/schemas/structureSchema.ts";

export const structureOptionsSection = declareSection({
  declaration: structureSchema,
  resolve(_input, _config, reading): OutputOf<typeof structureSchema> {
    return reading.resolve(undefined);
  },
});
