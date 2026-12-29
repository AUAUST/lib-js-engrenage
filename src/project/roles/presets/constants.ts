import { createRolePreset } from "#batiment/roles";
import { constantsRoleName } from "#batiment/roles/constants";

/**
 * Preset of the `constants` role: a public `constants.ts` file at the `pure`
 * level, also a package subpath, of any length.
 */
export const constants = createRolePreset({
  name: constantsRoleName,
  purpose: "Deeply read-only constants of the domain.",
  file: ["constants.ts"],
  effects: "pure",
  public: true,
  subpath: true,
  rules: { "engrenage/max-lines": "off" },
});
