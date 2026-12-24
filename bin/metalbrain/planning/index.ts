import { command, type CommandDeclaration } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { createIssue } from "#bin/metalbrain/planning/issue";
import { createWalk } from "#bin/metalbrain/planning/walk";
import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands drafting, publishing and walking issues, whose actions
 * ask `host` once they run.
 */
export function createPlanning(host: CommandHost): CommandDeclaration {
  return command({
    name: "planning",
    description: "Draft, publish and walk planned GitHub issues.",
    annotations: [
      helpNotes({
        consider: "When reading, searching, drafting, commenting on or closing any GitHub issue, planned or not.",
      }),
    ],
    subcommands: [createIssue(host), createWalk(host)],
  });
}
