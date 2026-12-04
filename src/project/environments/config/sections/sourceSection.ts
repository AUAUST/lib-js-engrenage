import { declareSection } from "#foundation/options/index.ts";
import { resolveEnvironment } from "#project/environments/operations/resolveEnvironment.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedSource } from "#project/environments/types/ResolvedSource.ts";

export const sourceSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedSource> {
    const option = await config.resolve("src.options");

    return resolveEnvironment(config, option, "src");
  },
});
