import { isWithin } from "#foundation/filesystem/index.ts";
import type { Plugin } from "#tools/vite/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { PackageName } from "#types/PackageName.ts";

/**
 * Creates a Vite plugin failing a test run that imports the package by its own
 * name and resolves into `outDir`, so source tests never run against built files.
 */
export function createOutDirGuard(
  name: string,
  {
    packageName,
    outDir,
  }: {
    /**
     * Name whose imports, bare or by subpath, are self-imports.
     */
    packageName: PackageName;
    /**
     * Build output no self-import may resolve into.
     */
    outDir: Directory;
  },
): Plugin {
  function isSelfReference(source: string): boolean {
    return source === packageName || source.startsWith(`${packageName}/`);
  }

  return {
    name,
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!isSelfReference(source)) {
        return null;
      }

      const resolved = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      });

      if (resolved !== null && isWithin(outDir, resolved.id)) {
        throw new Error(
          `'${source}' resolves to the build output ${resolved.id} while testing sources; add a tsconfig path for it`,
        );
      }

      return resolved;
    },
  };
}
