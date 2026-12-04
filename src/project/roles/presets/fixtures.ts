import { createRolePreset } from "#batiment/roles/index.ts";

/**
 * Preset of the `fixtures` role: nested to any depth, at the `pure` level.
 */
export const fixtures = createRolePreset({
  name: "fixtures",
  purpose: "Static test inputs.",
  nesting: "any",
  effects: "pure",
  docs: "helper",
});
