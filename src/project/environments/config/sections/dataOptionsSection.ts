import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { dataSchema } from "#project/environments/config/schemas/dataSchema.ts";
import type { ConfigResolver } from "#project/config";

export const dataOptionsSection = declareSection({
  declaration: dataSchema,
  resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): OutputOf<typeof dataSchema> {
    return reading.resolve(undefined);
  },
});
