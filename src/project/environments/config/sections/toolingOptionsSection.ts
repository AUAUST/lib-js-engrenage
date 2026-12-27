import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { toolingSchema } from "#project/environments/config/schemas/toolingSchema.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const toolingOptionsSection = declareSection({
  declaration: toolingSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof toolingSchema>> {
    return reading.resolve(await readStructureContext(config));
  },
});
