import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@type`: a required `{type}`, no body.
 *
 * @experimental
 */
export const type = createTagPreset({
  name: "type",
  type: "required",
  body: "none",
});
