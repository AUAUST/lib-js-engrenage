import { resolveWithin } from "#foundation/filesystem/index.ts";
import {
  declare,
  declareObject,
  directorySchema,
} from "#foundation/options/index.ts";
import { defaultCacheDirectory } from "#project/cache/constants.ts";
import type { Directory } from "#types/Directory.ts";

export const cacheSchema = declareObject(
  {
    dir: declare(directorySchema, {
      description: "Directory, inside the project, where tools keep their caches (TypeScript build info, jscpd), one folder per tool.",
      optional: { value: defaultCacheDirectory },
      adjust(input, _fallback, context: { root: Directory }) {
        resolveWithin(context.root, input);

        return input;
      },
    }),
  },
  {
    optional: true,
  },
);
