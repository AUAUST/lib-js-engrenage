import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@defaultValue`: a text body stating the default value.
 *
 * @experimental
 */
export const defaultValue = createTagPreset({
  name: "defaultValue",
  body: "text",
});
