import ignore from "ignore";

import { endsWith } from "@auaust/toolkit/string";

import { normalizeInnerPath } from "#tools/git/utils/normalizeInnerPath.ts";
import type { Globs } from "#types";

/**
 * Matches the paths relative to their directory that .gitignore lines reading
 * `patterns` ignore; one without a trailing slash may name a file or a directory,
 * unless `filesOnly`.
 */
export function createIgnoreMatcher(
  patterns: Globs,
  { filesOnly = false }: { filesOnly?: boolean } = {},
): (path: string) => boolean {
  const matcher = ignore({ ignorecase: false }).add(patterns);

  return function matches(path: string): boolean {
    const normal = normalizeInnerPath(path);

    if (normal === undefined || normal === "." || normal === "./") {
      return false;
    }

    return (
      matcher.ignores(normal) ||
      (!filesOnly && !endsWith(normal, "/") && matcher.ignores(`${normal}/`))
    );
  };
}
