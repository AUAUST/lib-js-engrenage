import { declareSection, type OutputOf } from "#foundation/options";
import { toolingSchema } from "#project/environments/config/schemas/toolingSchema.ts";
import type { ConfigResolver } from "#project/config";

export const toolingOptionsSection = declareSection({
  declaration: toolingSchema,
  resolve(input, config: ConfigResolver): OutputOf<typeof toolingSchema> {
    return toolingSchema.resolve(
      input,
      { reporter: config.context.reporter },
      "tooling",
    );
  },
});
