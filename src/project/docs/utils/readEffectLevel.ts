import { isString } from "@auaust/toolkit";
import { find } from "@auaust/toolkit/array";

import { defaultEffectLevels } from "#batiment/effects/constants";
import type { DocTag } from "#project/docs/types";

/**
 * The invocation level an effect doc tag declares, `undefined` for any other tag.
 */
export function readEffectLevel({ name, value }: DocTag): string | undefined {
  if (name === "effect") {
    return isString(value) ? value : undefined;
  }

  return find(defaultEffectLevels, (level) => level === name);
}
