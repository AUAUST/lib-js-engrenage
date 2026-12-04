import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@description`: a text body describing the declaration.
 *
 * @experimental
 */
export const description = createTagPreset({
  name: "description",
  body: "text",
});
