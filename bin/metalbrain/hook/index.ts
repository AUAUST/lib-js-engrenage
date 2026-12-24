import { command, type CommandDeclaration } from "@auaust/extendo";
import { chainNotes } from "@auaust/extendo/chain";
import { helpNotes } from "@auaust/extendo/help";

import { createClaude } from "#bin/metalbrain/hook/claude";
import type { HookHost } from "#metalbrain/commands";

/**
 * Name of the command group running the agent hooks.
 */
export const hookCommand = "hook";

/**
 * Declares the hook commands, whose checks ask `host` once they run.
 *
 * @effectful
 */
export function createHook(host: HookHost): CommandDeclaration {
  return command({
    name: hookCommand,
    description: "Run the metalbrain agent hooks, reading each runtime's hook payload from stdin.",
    scenario: "json",
    annotations: [
      chainNotes({ chainable: false }),
      helpNotes({ plumbing: true }),
    ],
    subcommands: [createClaude(host)],
  });
}
