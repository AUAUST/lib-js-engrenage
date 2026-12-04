import { declareSection } from "#foundation/options";
import type { ScopeTree } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

export const scopesSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ScopeTree> {
    const context = await config.resolve("structure.context");

    const { tree } = await context.discover();

    return tree;
  },
});
