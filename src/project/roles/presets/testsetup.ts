import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `testsetup` role: a discovered `setup.ts` file, at the `effectful`
 * level, whose hooks may share state across the tests they run around.
 */
export const testsetup = createRolePreset({
  name: "testsetup",
  purpose: "Test runner setup file.",
  file: ["setup.ts"],
  discovered: true,
  effects: "effectful",
  stateful: true,
});
