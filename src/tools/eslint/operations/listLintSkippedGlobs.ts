import { filter, map } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

import { eslintDefaultIgnores } from "#tools/eslint/constants";
import { listLintIgnoredGlobs } from "#tools/eslint/operations/listLintIgnoredGlobs.ts";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

const treeSuffix = "/**";

/**
 * The globs of every file and directory ESLint leaves out of its runs.
 */
export async function listLintSkippedGlobs(
  config: LoadedConfig,
): Promise<Globs> {
  const git = await config.resolve("git");

  // @debt mirrors the paths ESLint's traversal skips, from engrenage's ignores, which hold no ignore the project's own config adds or a disabled `ignore` option drops
  const trees = [
    ...eslintDefaultIgnores,
    ...(await git.ignored),
    ...(await listLintIgnoredGlobs(config)),
  ];

  // @debt `<directory>/**` misses the directory's dot entries under glob matching, so each tree's directory is skipped whole as well
  return [
    ...trees,
    ...map(
      filter(trees, (glob) => {
        return endsWith(glob, treeSuffix);
      }),
      (glob) => {
        return glob.slice(0, -treeSuffix.length);
      },
    ),
  ];
}
