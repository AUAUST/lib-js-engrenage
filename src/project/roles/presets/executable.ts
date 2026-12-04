import { executableRoleName } from "#batiment/roles/constants.ts";
import { createRolePreset } from "#batiment/roles/index.ts";

/**
 * Preset of the role of `executable.ts` files; structure reads a program's
 * executable from it. Runs at the `effectful` level.
 */
export const executable = createRolePreset({
  name: executableRoleName,
  purpose: "A program's executable, whose importing is its behavior: it loads its domain's program and runs it.",
  file: ["executable.ts"],
  effects: "effectful",
});
