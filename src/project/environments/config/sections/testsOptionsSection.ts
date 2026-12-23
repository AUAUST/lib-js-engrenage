import { declareSection, type OutputOf } from "#foundation/options";
import { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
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
        roleContract: await config.resolve("roles.contract"),
        domainContract: await config.resolve("structure.domainContract"),
        reporter: config.context.reporter,
      },
      "tests",
    );
  },
});
