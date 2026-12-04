import { freeze } from "@auaust/toolkit/object";

import { declarationKey } from "#project/config/constants.ts";
import type { Declaration, DeclarationOptions } from "#project/config/index.ts";

/**
 * Declares a `define.values` global a build tool's own config sets, typing it in
 * `src`'s `env.d.ts` without passing it to any tool.
 */
export function declare(
  type: string,
  { description }: DeclarationOptions = {},
): Declaration {
  return freeze({
    [declarationKey]: true,
    type,
    description,
  });
}
