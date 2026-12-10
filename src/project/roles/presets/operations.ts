import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `operations` role: modules each exporting its file's name, at
 * the `effectful` level.
 */
export const operations = createRolePreset({
  name: "operations",
  purpose: "Effectful logic of the domain, each call keeping no state afterwards.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});
