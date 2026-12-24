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
        structureContract: await config.resolve("structure.contract"),
        reporter: config.context.reporter,
      },
      "src",
    );
  },
});
