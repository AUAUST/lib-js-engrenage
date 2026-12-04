import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@default`: a text body stating the default value.
 *
 * @experimental
 */
export const defaultTag = createTagPreset({
  name: "default",
  body: "text",
});
