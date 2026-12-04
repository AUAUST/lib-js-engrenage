import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { dataSchema } from "#project/environments/config/schemas/dataSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const dataOptionsSection = declareSection({
  declaration: dataSchema,
  resolve(input, config: ConfigResolver): OutputOf<typeof dataSchema> {
    return dataSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "data",
    );
  },
});
