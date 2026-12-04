import { loadPrettier } from "#tools/prettier/operations/loadPrettier.ts";
import type { Formatter } from "#project/format/ports/Formatter.ts";

/**
 * Formats `content` as the file at `path` with the project's Prettier config;
 * `undefined` when Prettier is not installed, ignores the file or infers
 * no parser for it.
 */
export const formatWithPrettier: Formatter = async (
  content,
  { path, config },
) => {
  const prettier = loadPrettier(config.context.root);

  if (prettier === undefined) {
    return;
  }

  const resources = await config.resolve("resources");

  const options = await prettier.resolveConfig(path);

  const { ignored, inferredParser } = await prettier.getFileInfo(path, {
    ignorePath: resources.get("prettierignore") === undefined
      ? undefined
      : resources.path("prettierignore"),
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
