import { freeze } from "@auaust/toolkit/object";

import type { TagDeclaration, TagPreset } from "#project/docs/types";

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
