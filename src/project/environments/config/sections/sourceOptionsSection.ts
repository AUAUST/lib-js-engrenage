import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { sourceSchema } from "#project/environments/config/schemas/sourceSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const sourceOptionsSection = declareSection({
  declaration: sourceSchema,
  resolve(input, config: ConfigResolver): OutputOf<typeof sourceSchema> {
    return sourceSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "src",
    );
  },
});
