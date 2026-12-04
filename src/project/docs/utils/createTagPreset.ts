import { freeze } from "@auaust/toolkit/object";

import type { TagDeclaration } from "#project/docs/types/TagDeclaration.ts";
import type { TagPreset } from "#project/docs/types/TagPreset.ts";

/**
 * Creates a tag preset declaring a tag with `defaults`, for a project or an
 * extension to declare its own tags.
 *
 * @experimental
 */
export function createTagPreset(defaults: TagDeclaration): TagPreset {
  return function preset(options = {}) {
    return freeze({ ...defaults, ...options });
  };
}
