import { declareSection } from "#foundation/options";
import type { EntityIndex } from "#batiment/structure";
import type { ConfigResolver } from "#project/config";

export const entitiesSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<EntityIndex> {
    const scopes = await config.resolve("entities.scopes");

    return scopes.load();
  },
});
