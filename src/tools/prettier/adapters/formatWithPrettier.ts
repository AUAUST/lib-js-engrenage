import { dirname, relative } from "node:path";

import { createIgnoreMatcher, readIgnorePatterns } from "#tools/git";
import { loadPrettier } from "#tools/prettier/operations/loadPrettier.ts";
import type { LoadedConfig } from "#project/config";
import type { Formatter } from "#project/format/ports";
import type { File } from "#types";

async function isIgnored(config: LoadedConfig, path: File): Promise<boolean> {
  const resources = await config.resolve("resources");

  if (resources.get("prettierignore") === undefined) {
    return false;
  }

  const ignoreFile = resources.path("prettierignore");

  const patterns = await readIgnorePatterns(
    config.context.filesystem,
    ignoreFile,
  );

  return createIgnoreMatcher(patterns)(relative(dirname(ignoreFile), path));
}

/**
 * `undefined` when Prettier is not installed, ignores the file or infers no
 * parser for it. Reads the ignore file as staged, since sync may write it.
 */
export const formatWithPrettier: Formatter = async (
  content,
  { path, config },
) => {
  const prettier = loadPrettier(config.context.root);

  if (prettier === undefined || (await isIgnored(config, path))) {
    return;
  }

  const options = await prettier.resolveConfig(path);

  const { ignored, inferredParser } = await prettier.getFileInfo(path, {
    resolveConfig: false,
    plugins: options?.plugins,
  });

  if (ignored || (options?.parser === undefined && inferredParser === null)) {
    return;
  }

  return prettier.format(content, {
    ...options,
    filepath: path,
  });
};
