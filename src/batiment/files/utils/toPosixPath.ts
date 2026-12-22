import { sep } from "node:path";

/**
 * `path` with each platform separator replaced by `/`.
 */
export function toPosixPath(path: string): string {
  return path.split(sep).join("/");
}
