import { dirname, relative } from "node:path";

import { createIgnoreMatcher } from "#tools/git";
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

  const content = await config.context.filesystem.read(ignoreFile);

  if (content === undefined) {
    return false;
  }

  return createIgnoreMatcher(content.split(/\r?\n/))(
    relative(dirname(ignoreFile), path),
  );
}

/**
 * Formats `content` as the file at `path` with the project's Prettier config;
 * `undefined` when Prettier is not installed, ignores the file or infers no
 * parser for it. Reads the ignore file as staged, since sync may write it beside
 * the files it ignores.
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
