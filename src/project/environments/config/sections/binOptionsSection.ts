import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { binSchema } from "#project/environments/config/schemas/binSchema.ts";
import { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
import type { ConfigResolver } from "#project/config/index.ts";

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
        reporter: config.context.reporter,
      },
      "bin",
    );
  },
});
