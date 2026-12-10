import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `factories` role: modules each exporting its file's name, a
 * `create…` function returning a new instance per call, evaluating at `confined`
 * and invoking at `effectful`.
 */
export const factories = createRolePreset({
  name: "factories",
  purpose: "Effectful instance factories implementing `apis/` interfaces, each call returning a new instance whose methods share state; port implementations and tool plugins stay in their roles.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
});
