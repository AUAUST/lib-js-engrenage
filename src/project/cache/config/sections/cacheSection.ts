import { freeze } from "@auaust/toolkit/object";

import { resolveWithin } from "#foundation/filesystem";
import { declareSection } from "#foundation/options";
import { cacheSchema } from "#project/cache/config/schemas/cacheSchema.ts";
import type { ResolvedCache } from "#project/cache/types";
import type { ConfigResolver } from "#project/config";
import type { PackageName } from "#types";

export const cacheSection = declareSection({
  declaration: cacheSchema,
  resolve(_input, config: ConfigResolver, reading): ResolvedCache {
    const { root } = config.context;

    const { dir } = reading.resolve({ root });

    return freeze({
      dir,
      for(packageName: PackageName) {
        return resolveWithin(root, dir, packageName);
      },
    });
  },
});
