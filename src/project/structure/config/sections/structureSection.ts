import { declareSection } from "#foundation/options";
import type { ResolvedStructure } from "#batiment/structure";
import type { ConfigResolver } from "#project/config";

export const structureSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedStructure> {
    const context = await config.resolve("structure.context");

    return context.walk(config.context.scopeDir);
  },
});
