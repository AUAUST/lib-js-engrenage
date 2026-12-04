import { freeze } from "@auaust/toolkit/object";

import { resolveWithin } from "#foundation/filesystem";
import { declareSection } from "#foundation/options";
import { cacheSchema } from "#project/cache/config/schemas/cacheSchema.ts";
import type { ResolvedCache } from "#project/cache/types/ResolvedCache.ts";
import type { ConfigResolver } from "#project/config";
import type { PackageName } from "#types/PackageName.ts";

export const cacheSection = declareSection({
  declaration: cacheSchema,
  resolve(input, config: ConfigResolver): ResolvedCache {
    const { root } = config.context;

    const { dir } = cacheSchema.resolve(input, { root }, "cache");

    return freeze({
      dir,
      for(packageName: PackageName) {
        return resolveWithin(root, dir, packageName);
      },
    });
  },
});
