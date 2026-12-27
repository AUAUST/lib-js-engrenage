import { some } from "@auaust/toolkit/array";

import { isWithin } from "#foundation/filesystem";
import type { Plugin } from "#tools/vite";
import type { Directories } from "#types";

/**
 * Creates a Vite plugin failing a test run in which any import resolves into
 * `sourceDirs`, so build tests never run against sources.
 */
export function createSourceGuard(
  name: string,
  {
    sourceDirs,
  }: {
    /**
     * Directories no import may resolve into.
     */
    sourceDirs: Directories;
  },
): Plugin {
  return {
    name,
    enforce: "pre",
    async resolveId(source, importer, options) {
      const resolved = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      });

      if (
        resolved !== null &&
        some(sourceDirs, (dir) => isWithin(dir, resolved.id))
      ) {
        throw new Error(
          `'${source}' resolves to the source ${resolved.id} while testing the build output; import the public entry, or rename the importing test to \`.test.src.ts\``,
        );
      }

      return resolved;
    },
  };
}
