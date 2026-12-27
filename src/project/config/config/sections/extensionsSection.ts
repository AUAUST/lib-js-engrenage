import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";

export const extensionsSection = declareSection({
  declaration: extensionsSchema,
  resolve(_input, _config, reading): OutputOf<typeof extensionsSchema> {
    return reading.resolve(undefined);
  },
});
