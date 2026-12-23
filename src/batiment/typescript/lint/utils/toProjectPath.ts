import { relative, resolve } from "node:path";

import { toPosixPath } from "#batiment/files";
import type { Directory, File } from "#types";

/**
 * `path`, absolute or relative to `root`, as a POSIX path relative to `root`.
 */
export function toProjectPath(root: Directory, path: string): File {
  return toPosixPath(relative(root, resolve(root, path)));
}
