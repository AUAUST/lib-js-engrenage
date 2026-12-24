import { declareSection, type OutputOf } from "#foundation/options";
import { sourceSchema } from "#project/environments/config/schemas/sourceSchema.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const sourceOptionsSection = declareSection({
  declaration: sourceSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof sourceSchema>> {
    return sourceSchema.resolve(
      input,
      await readStructureContext(config),
      "src",
    );
  },
});
