import { programRoleName } from "#batiment/roles/constants.ts";
import { createRolePreset } from "#batiment/roles/index.ts";

/**
 * Preset of the role of `program.ts` files, each default-exporting a program the
 * scripts source mounts, which finds them by this role's file. Its `confined`
 * evaluation ceiling is what importing it costs.
 */
export const program = createRolePreset({
  name: programRoleName,
  purpose: "A program a directory source mounts, default-exported unexecuted; a directory without one is a domain the programs share.",
  file: ["program.ts"],
  exports: "default",
  discovered: true,
  effects: { evaluation: "confined" },
});
