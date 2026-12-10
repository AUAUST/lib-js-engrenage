import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `testhelpers` role, read from `helpers` directories: each module
 * exporting its file's name, at the `effectful` invocation level.
 */
export const testhelpers = createRolePreset({
  name: "testhelpers",
  aliases: ["helpers"],
  purpose: "Reusable test helpers.",
  exports: "named-match",
  // @debt make it observing once the type is added; a test helper may read the environment's doubles or context, but it must not produce side effects that'd fail in non-isolated tests.
  effects: { evaluation: "confined", invocation: "effectful" },
  docs: "helper",
});
