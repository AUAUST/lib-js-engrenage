import { declareSection } from "#foundation/options";
import { defineSchema } from "#project/environments/config/schemas/defineSchema.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedDefine } from "#project/environments/types";

export const defineSection = declareSection({
  declaration: defineSchema,
  async resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<ResolvedDefine> {
    const { root, configFile, filesystem } = config.context;

    return reading.resolve({
      root,
      configFile,
      packageJson: await config.resolve("packageJson"),
      filesystem,
    });
  },
});
