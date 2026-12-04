import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `ports` role: public type-only modules, each exporting its file's
 * name, at the `pure` level.
 */
export const ports = createRolePreset({
  name: "ports",
  purpose: "Interfaces other domains implement, definers' included, importable module by module.",
  exports: "named-match",
  public: true,
  typeOnly: true,
  index: true,
  effects: "pure",
  docs: "spec",
});
