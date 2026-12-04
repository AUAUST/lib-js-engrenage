import { declareSection } from "#foundation/options/index.ts";
import type { ResolvedStructure } from "#batiment/structure/index.ts";
import type { ConfigResolver } from "#project/config/index.ts";

export const structureSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedStructure> {
    const context = await config.resolve("structure.context");

    return context.walk(config.context.scopeDir);
  },
});
