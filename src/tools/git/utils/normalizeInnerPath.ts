import { isAbsolute, posix } from "node:path";

const outsidePattern = /^(?:~|\.\.(?:\/|$))/u;

/**
 * `path` normalized, its trailing slash kept; `undefined` for a path outside the
 * directory it is relative to: absolute, under a home directory, or escaping it.
 */
export function normalizeInnerPath(path: string): string | undefined {
  const normal = posix.normalize(path);

  return isAbsolute(normal) || outsidePattern.test(normal) ? undefined : normal;
}
