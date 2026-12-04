import { isWithin } from "#foundation/filesystem/index.ts";
import type { Plugin } from "#tools/vite/index.ts";
import type { Directories } from "#types/Directories.ts";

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
        sourceDirs.some((dir) => isWithin(dir, resolved.id))
      ) {
        throw new Error(
          `'${source}' resolves to the source ${resolved.id} while testing the build output; import the public entry, or rename the importing test to \`.test.src.ts\``,
        );
      }

      return resolved;
    },
  };
}
