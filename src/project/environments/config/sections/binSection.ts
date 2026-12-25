import { composer } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { resolveEnvironment } from "#project/environments/operations/resolveEnvironment.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedBin } from "#project/environments/types";

export const binSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ResolvedBin> {
    const option = await config.resolve("bin.options");

    return freeze(
      composer.compose(
        {
          entries: option.entries,
          selfLink: option.selfLink,
        },
        composer.values(await resolveEnvironment(config, option, "bin")),
      ),
    );
  },
});
