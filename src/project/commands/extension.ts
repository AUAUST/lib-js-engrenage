import { commandContribution } from "#project/commands/constants";
// @debt the `cli.commands` augmentation of `Engrenage.Slots` reaches a program contributing to the slot only through this import, which only the JSDoc link uses
import type { CommandContribution } from "#project/commands/ports";
import type { Extension } from "#project/config";

/**
 * Owns the `cli.commands` slot, each entry a {@link CommandContribution}: a
 * command extensions contribute to engrenage's CLI.
 */
export default {
  name: "project/commands",
  owns: {
    slots: {
      "cli.commands": { entry: commandContribution },
    },
  },
} satisfies Extension;
