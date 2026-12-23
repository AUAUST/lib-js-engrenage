import { declareSection, type OutputOf } from "#foundation/options";
import { sourceSchema } from "#project/environments/config/schemas/sourceSchema.ts";
import type { ConfigResolver } from "#project/config";

export const sourceOptionsSection = declareSection({
  declaration: sourceSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof sourceSchema>> {
    return sourceSchema.resolve(
      input,
      {
        roleContract: await config.resolve("roles.contract"),
        domainContract: await config.resolve("structure.domainContract"),
        reporter: config.context.reporter,
      },
      "src",
    );
  },
});
