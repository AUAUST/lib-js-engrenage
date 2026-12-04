import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedEnvironment } from "#project/environments/ports/ResolvedEnvironment.ts";

export const referenceSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedEnvironment> {
    const {
      dirs,
      active,
    } = await discoverDeclaredEnvironment(config, "reference");

    return freeze({
      active,
      dirs,
    });
  },
});
