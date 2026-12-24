import { declareSection, type OutputOf } from "#foundation/options";
import { binSchema } from "#project/environments/config/schemas/binSchema.ts";
import { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const binOptionsSection = declareSection({
  declaration: binSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof binSchema>> {
    return binSchema.resolve(
      input,
      {
        ...(await readLayoutContext(config)),
        ...(await readStructureContext(config)),
      },
      "bin",
    );
  },
});
