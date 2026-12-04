import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@returns`: a text body describing the result.
 *
 * @experimental
 */
export const returns = createTagPreset({
  name: "returns",
  body: "text",
});
