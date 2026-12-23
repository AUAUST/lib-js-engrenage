import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `tsconfig` role: the tsconfigs of a namespace's environments.
 */
export const tsconfig = createRolePreset({
  name: "tsconfig",
  purpose: "TypeScript configuration of the directory's environments.",
  file: ["tsconfig.json", "tsconfig.*.json"],
});
