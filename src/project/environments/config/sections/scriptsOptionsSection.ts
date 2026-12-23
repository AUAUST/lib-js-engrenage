import { declareSection, type OutputOf } from "#foundation/options";
import { scriptsSchema } from "#project/environments/config/schemas/scriptsSchema.ts";
import { readLayoutContext } from "#project/environments/operations/readLayoutContext.ts";
import type { ConfigResolver } from "#project/config";

export const scriptsOptionsSection = declareSection({
  declaration: scriptsSchema,
  async resolve(
    input,
    config: ConfigResolver,
  ): Promise<OutputOf<typeof scriptsSchema>> {
    return scriptsSchema.resolve(
      input,
      {
        ...(await readLayoutContext(config)),
        roleContract: await config.resolve("roles.contract"),
        domainContract: await config.resolve("structure.domainContract"),
        reporter: config.context.reporter,
      },
      "scripts",
    );
  },
});
