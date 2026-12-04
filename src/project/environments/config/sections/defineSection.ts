import { declareSection } from "#foundation/options/index.ts";
import { defineSchema } from "#project/environments/config/schemas/defineSchema.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedDefine } from "#project/environments/types/ResolvedDefine.ts";

export const defineSection = declareSection({
  declaration: defineSchema,
  async resolve(input, config: ConfigResolver): Promise<ResolvedDefine> {
    const { root, configFile, filesystem } = config.context;

    return defineSchema.resolve(
      input,
      {
        root,
        configFile,
        packageJson: await config.resolve("packageJson"),
        filesystem,
      },
      "define",
    );
  },
});
