import type { OutputOf } from "@auaust/nexus/options";

import { declareSection } from "#foundation/options";
import { staticSchema } from "#project/environments/config/schemas/staticSchema.ts";
import type { ConfigResolver } from "#project/config";

export const staticOptionsSection = declareSection({
  declaration: staticSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<OutputOf<typeof staticSchema>> {
    return reading.resolve({
      traits: await config.resolve("traits"),
    });
  },
});
