import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options/index.ts";
import { discoverDeclaredEnvironment } from "#project/environments/operations/discoverDeclaredEnvironment.ts";
import { listPlacementGlobs } from "#project/environments/operations/listPlacementGlobs.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedTooling } from "#project/environments/types/ResolvedTooling.ts";

export const toolingSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedTooling> {
    const {
      dirs,
      rootFiles,
      active,
    } = await discoverDeclaredEnvironment(config, "tooling");

    const globs = await listPlacementGlobs(config, dirs);

    return freeze({
      active,
      dirs,
      rootFiles,
      globs: [...rootFiles, ...globs],
    });
  },
});
