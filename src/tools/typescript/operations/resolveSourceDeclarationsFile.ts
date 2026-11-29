import { posix } from "node:path";

import { filesIn } from "#foundation/filesystem/index";
import { environmentDeclarationsFile } from "#project/tsconfig/index";
import type { ConfigResolver } from "#project/config/index";
import type { File } from "#types/File";

/**
 * The ambient declarations file of the scope's `src`, at the root of its first
 * directory and relative to the project root, as environment directories are;
 * `undefined` when `src` has no directory.
 */
export async function resolveSourceDeclarationsFile(
  config: ConfigResolver,
): Promise<File | undefined> {
  const { dirs } = await config.resolve("src");

  const [file] = filesIn(dirs.slice(0, 1), environmentDeclarationsFile);

  return file == null ? undefined : posix.normalize(file);
}
