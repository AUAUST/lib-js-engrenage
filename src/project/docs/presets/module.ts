import { createTagPreset } from "#project/docs/utils/createTagPreset.ts";

/**
 * Declares `@module`: one line naming the module.
 *
 * @experimental
 */
export const module = createTagPreset({
  name: "module",
  body: "inline",
});
