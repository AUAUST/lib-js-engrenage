import { isNonEmptyArray } from "@auaust/toolkit/array";

import { resolveScopeDirectory } from "#tools/vite/utils/resolveScopeDirectory.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedSource } from "#project/environments";
import type { Directory } from "#types";

/**
 * The root Vite builds from: the single directory of an active `source`,
 * else the scope's root.
 */
export function resolveViteRoot(
  context: ConfigResolver["context"],
  source: ResolvedSource,
): Directory {
  const [directory, ...others] = source.dirs;

  return !source.active || directory === undefined || isNonEmptyArray(others)
    ? context.root
    : resolveScopeDirectory(context, directory);
}
