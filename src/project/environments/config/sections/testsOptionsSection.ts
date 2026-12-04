import { declareSection, type OutputOf } from "#foundation/options/index.ts";
import { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const testsOptionsSection = declareSection({
  declaration: testsSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof testsSchema>> {
    const { published } = await config.resolve("traits");

    return testsSchema.resolve(
      input,
      { published, reporter: config.context.reporter },
      "tests",
    );
  },
});
