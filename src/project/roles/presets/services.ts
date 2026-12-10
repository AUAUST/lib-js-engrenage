import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `services` role: modules each exporting its file's name, one
 * instance living as long as its runtime and keeping state across calls,
 * evaluating at `confined` so it starts no effect before its first use, and
 * invoking at `effectful`.
 */
export const services = createRolePreset({
  name: "services",
  purpose: "Instances living as long as their runtime, one per module, each holding shared state of the domain and the operations acting on it.",
  exports: "named-match",
  effects: { evaluation: "confined", invocation: "effectful" },
  stateful: true,
});
