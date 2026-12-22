import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `evaluated` role: a `*.config.ts` file, or one in the project's
 * `.config/`, whose evaluation is its behavior, at the `effectful` level.
 */
export const evaluated = createRolePreset({
  name: "evaluated",
  purpose: "A module whose evaluation is its behavior.",
  file: ["*.config.ts", ".config/*.ts"],
  effects: "effectful",
});
