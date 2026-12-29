import { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
import type { Alias } from "#batiment/structure";
import type { Directory } from "#types";

/**
 * The pattern alias reaching every file below the directory `path` under `key`.
 */
export function createDirectoryAlias(
  scope: Directory,
  path: Directory,
  { key, source }: { key: string; source: string },
): Alias {
  return {
    key: `#${key}/*`,
    target: `${getAliasTarget(scope, path)}/*`,
    source,
    path,
  };
}
