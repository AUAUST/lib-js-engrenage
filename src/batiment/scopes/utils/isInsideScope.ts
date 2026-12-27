import { startsWith } from "@auaust/toolkit/string";

import { rootScope } from "#batiment/scopes/constants";
import type { Directory } from "#types";

/**
 * Whether `dir`, another directory than `scope`, lies inside it.
 */
export function isInsideScope(dir: Directory, scope: Directory): boolean {
  return scope === rootScope || startsWith(dir, `${scope}/`);
}
