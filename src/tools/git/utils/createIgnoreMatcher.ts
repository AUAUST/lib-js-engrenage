import ignore from "ignore";

import { endsWith } from "@auaust/toolkit/string";

import { normalizeInnerPath } from "#tools/git/utils/normalizeInnerPath.ts";
import type { Globs } from "#types";

/**
 * Matches a path relative to the directory `patterns` apply in as Git would
 * by .gitignore lines reading `patterns`, never one outside that directory.
 * A path without a trailing slash matches as a file or a directory, since it
 * may name neither yet.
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
      (!endsWith(normal, "/") && matcher.ignores(`${normal}/`))
    );
  };
}
