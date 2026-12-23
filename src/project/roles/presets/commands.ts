import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `commands` role: any `.ts` file no other role matches, its
 * exports and effects left open.
 */
export const commands = createRolePreset({
  name: "commands",
  purpose: "Modules beside a command group's index, each holding a command, several or a group.",
  file: ["*.ts"],
});
