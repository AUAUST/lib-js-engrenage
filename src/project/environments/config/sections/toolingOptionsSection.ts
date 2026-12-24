import { declareSection, type OutputOf } from "#foundation/options";
import { toolingSchema } from "#project/environments/config/schemas/toolingSchema.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const toolingOptionsSection = declareSection({
  declaration: toolingSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof toolingSchema>> {
    return toolingSchema.resolve(
      input,
      await readStructureContext(config),
      "tooling",
    );
  },
});
