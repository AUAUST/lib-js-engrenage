import { isString } from "@auaust/toolkit";

import { defaultEffectLevels } from "#batiment/effects/constants.ts";
import type { DocTag } from "#project/docs/types/DocTag.ts";

/**
 * The invocation level an effect doc tag declares, `undefined` for any other tag.
 */
export function readEffectLevel({ name, value }: DocTag): string | undefined {
  if (name === "effect") {
    return isString(value) ? value : undefined;
  }

  return defaultEffectLevels.find((level) => level === name);
}
