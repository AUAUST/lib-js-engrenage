import { declare, declareObject, type Resolution } from "@auaust/nexus/options";

import { resolveWithin } from "#foundation/filesystem";
import { directorySchema } from "#foundation/options";
import { defaultCacheDirectory } from "#project/cache/constants";
import type { Directory } from "#types";

export const cacheSchema = declareObject(
  {
    dir: declare(directorySchema, {
      description: "Directory, inside the project, where tools keep their caches (TypeScript build info, jscpd), one folder per tool.",
      optional: { value: defaultCacheDirectory },
      adjust(input, _fallback, { context }: Resolution<{ root: Directory }>) {
        resolveWithin(context.root, input);

        return input;
      },
    }),
  },
  {
    optional: true,
  },
);
