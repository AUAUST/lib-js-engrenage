import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { extensionsSchema } from "#project/config/config/schemas/extensionsSchema.ts";

export const extensionsSection = declareSection({
  declaration: extensionsSchema,
  resolve(input): OutputOf<typeof extensionsSchema> {
    return extensionsSchema.resolve(input, undefined, "extensions");
  },
});
