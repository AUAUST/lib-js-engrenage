import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const testsOptionsSection = declareSection({
  declaration: testsSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof testsSchema>> {
    const { published } = await config.resolve("traits");

    return reading.resolve({
      published,
      ...(await readStructureContext(config)),
    });
  },
});
