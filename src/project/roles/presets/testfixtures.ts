import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `testfixtures` role, read from `fixtures` directories: nested to
 * any depth, at the `pure` level.
 */
export const testfixtures = createRolePreset({
  name: "testfixtures",
  aliases: ["fixtures"],
  purpose: "Static test inputs.",
  nesting: "any",
  effects: "pure",
  docs: "helper",
});
