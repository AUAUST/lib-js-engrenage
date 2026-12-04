import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `types` role: type-only modules, each exporting its file's name
 * as a type and no value.
 */
export const types = createRolePreset({
  name: "types",
  purpose: "Types only, one per module.",
  exports: { values: "none", types: "named-match" },
  typeOnly: true,
  index: true,
  docs: "helper",
});
