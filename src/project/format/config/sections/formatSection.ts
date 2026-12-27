import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { formatSchema } from "#project/format/config/schemas/formatSchema.ts";

export const formatSection = declareSection({
  declaration: formatSchema,
  resolve(_input, _config, reading): OutputOf<typeof formatSchema> {
    return reading.resolve(undefined);
  },
});
