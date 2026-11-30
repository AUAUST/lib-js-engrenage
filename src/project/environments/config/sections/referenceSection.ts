import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index";
import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment";
import type { ConfigResolver } from "#project/config/index";
import type { ResolvedEnvironment } from "#project/environments/ports/ResolvedEnvironment";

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
