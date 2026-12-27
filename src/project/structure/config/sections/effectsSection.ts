import { awaitAll } from "@auaust/toolkit/async";

import { resolveModuleEffects } from "#batiment/typescript";
import { engrenage } from "#constants";
import { readDataFile } from "#foundation/data";
import { declareSection } from "#foundation/options";
import type { ResolvedEffects } from "#batiment/effects";
import type { ConfigResolver } from "#project/config";

export const effectsSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedEffects> {
    const [{ effects }, shipped] = await awaitAll([
      config.resolve("structure.options"),
      readDataFile(`${engrenage}/effects/modules.json`),
    ]);

    return resolveModuleEffects({ ...effects, shipped });
  },
});
