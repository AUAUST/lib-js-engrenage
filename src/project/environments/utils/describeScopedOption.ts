import { rootScope } from "#batiment/scopes/constants";
import type { Directory } from "#types";

/**
 * Names the option at `path` in a message, with the workspace whose config it
 * belongs to outside the root.
 */
export function describeScopedOption(
  path: string,
  scopeDir: Directory,
): string {
  return scopeDir === rootScope ? path : `${path} in the workspace ${scopeDir}`;
}
