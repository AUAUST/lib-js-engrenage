import { declareSection, type OutputOf } from "#foundation/options";
import { toolingSchema } from "#project/environments/config/schemas/toolingSchema.ts";
import type { ConfigResolver } from "#project/config";

export const toolingOptionsSection = declareSection({
  declaration: toolingSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof toolingSchema>> {
    return toolingSchema.resolve(
      input,
      {
        roleContract: await config.resolve("roles.contract"),
        domainContract: await config.resolve("structure.domainContract"),
        reporter: config.context.reporter,
      },
      "tooling",
    );
  },
});
