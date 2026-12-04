import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { structureSchema } from "#project/structure/config/schemas/structureSchema.ts";

export const structureOptionsSection = declareSection({
  declaration: structureSchema,
  resolve(input): OutputOf<typeof structureSchema> {
    return structureSchema.resolve(input, undefined, "structure");
  },
});
