import { declareSection, type OutputOf } from "#foundation/options";
import { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
import { readStructureContext } from "#project/environments/operations/readStructureContext.ts";
import type { ConfigResolver } from "#project/config";

export const testsOptionsSection = declareSection({
  declaration: testsSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof testsSchema>> {
    const { published } = await config.resolve("traits");

    return testsSchema.resolve(
      input,
      {
        published,
        ...(await readStructureContext(config)),
      },
      "tests",
    );
  },
});
