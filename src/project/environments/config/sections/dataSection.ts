import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedData } from "#project/environments/types/ResolvedData.ts";

export const dataSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedData> {
    const option = await config.resolve("data.options");

    const { dirs, active } = await discoverDeclaredEnvironment(config, "data");

    return freeze({
      active,
      dirs,
      exports: option.exports,
    });
  },
});
