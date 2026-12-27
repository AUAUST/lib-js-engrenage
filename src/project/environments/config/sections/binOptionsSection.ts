import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { binSchema } from "#project/environments/config/schemas/binSchema.ts";
import { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const binOptionsSection = declareSection({
  declaration: binSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof binSchema>> {
    return reading.resolve({
      ...(await readLayoutContext(config)),
      ...(await readStructureContext(config)),
    });
  },
});
