import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `testdoubles` role, read from `doubles` directories: each module
 * exporting its file's name, a factory building a stub, fake or spy on call and
 * holding no module-level state shared between tests.
 */
export const testdoubles = createRolePreset({
  name: "testdoubles",
  aliases: ["doubles"],
  purpose: "Stub, fake and spy factories, each building its double on call.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
  docs: "helper",
});
