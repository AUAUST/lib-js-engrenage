import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `apis` role: one type-only interface per module, checked by
 * the `api-interface` rule.
 */
export const apis = createRolePreset({
  name: "apis",
  purpose: "Interfaces of the objects the domain creates and hands out, one per module.",
  exports: "named-match",
  typeOnly: true,
  index: true,
  public: true,
  effects: "pure",
  docs: "spec",
});
