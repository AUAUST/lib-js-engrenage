import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@desc`: a text body describing the declaration.
 *
 * @experimental
 */
export const desc = createTagPreset({
  name: "desc",
  body: "text",
});
