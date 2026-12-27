import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { scriptsSchema } from "#project/environments/config/schemas/scriptsSchema.ts";
import { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const scriptsOptionsSection = declareSection({
  declaration: scriptsSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof scriptsSchema>> {
    return reading.resolve({
      ...(await readLayoutContext(config)),
      ...(await readStructureContext(config)),
    });
  },
});
