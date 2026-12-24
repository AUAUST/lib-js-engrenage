import { command, type CommandDeclaration } from "@auaust/extendo";

import { createHook } from "#bin/metalbrain/hook";
import type { CommandHost, HookHost } from "#metalbrain/commands";

async function loadBuiltins(
  loadCommands: () => Promise<CommandHost>,
): Promise<readonly CommandDeclaration[]> {
  const [{ listBuiltins }, host] = await Promise.all([
    import("#bin/metalbrain/builtins.ts"),
    loadCommands(),
  ]);

  return listBuiltins(host);
}

/**
 * Declares metalbrain's program, whose commands and hooks each ask their host
 * only once they run.
 *
 * @effectful
 */
export function createMetalbrain({
  loadCommands,
  hooks,
}: {
  loadCommands(): Promise<CommandHost>;
  hooks: HookHost;
}): CommandDeclaration {
  return command({
    name: "metalbrain",
    description: "Run agent tooling: dispatch, planning, GitHub metadata, records and hooks.",
    subcommands: [
      createHook(hooks),
      () => {
        return loadBuiltins(loadCommands);
      },
    ],
  });
}
