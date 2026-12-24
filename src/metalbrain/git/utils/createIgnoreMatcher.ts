import ignore from "ignore";

import { normalizeInnerPath } from "#metalbrain/git/utils/normalizeInnerPath.ts";
import type { Globs } from "#types";

/**
 * Matches a path as Git would by .gitignore lines reading `patterns`, never one
 * outside their directory; without a trailing slash, as a file or a directory.
 */
export function createIgnoreMatcher(
  patterns: Globs,
): (path: string) => boolean {
  const matcher = ignore({ ignorecase: false }).add(patterns);

  return function matches(path: string): boolean {
    const normal = normalizeInnerPath(path);

    if (normal === undefined || normal === "." || normal === "./") {
      return false;
    }

    return (
      matcher.ignores(normal) ||
      (!normal.endsWith("/") && matcher.ignores(`${normal}/`))
    );
  };
}
