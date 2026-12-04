import { program } from "#project/roles/index.ts";
import { commands } from "#project/structure/presets/commands.ts";
import type { RecursiveLayout } from "#batiment/structure/index.ts";

/**
 * Programs a directory source mounts: every directory of the environment root
 * holding a `program` role file is a program, the others domains the programs
 * share, and every directory below a program that is no role a command group,
 * with the roles of the `commands` layout.
 */
export const programs: RecursiveLayout = {
  ...commands,
  name: "programs",
  roles: [...commands.roles, program()],
  node: {
    label: "command group",
    description: "one directory per program, whose `program.ts` default-exports the program and whose optional `executable.ts` imports it and hands it to nexus's `launch`; a directory without `program.ts` is a domain the programs share, its `index.ts` its surface; below a program, one directory per command group, whose `index.ts` declares it; `actions/` holds one action module per command; any other module holds a command, several or a group, which a group's `index.ts` declares or loads.",
  },
};
