import { command, option, type CommandDeclaration } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the label commands, whose actions ask `host` once they run.
 */
export function createLabels(host: CommandHost): CommandDeclaration {
  return command({
    name: "labels",
    description: "Sync the current repository's labels with the config.",
    subcommands: [
      command({
        name: "sync",
        description: "Create and update the current repository's labels from `github.labels`, never deleting one.",
        options: [
          option({
            name: "check",
            type: "boolean",
            description: "write nothing and exit non-zero on a missing, differing or extra label",
            default: false,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/github/labels/actions/sync.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "prune",
        description: "Delete the current repository's labels absent from `github.labels`.",
        annotations: [
          helpNotes({
            consider: "Irreversible: deleting a label removes it from every issue.",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/github/labels/actions/prune.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
  });
}
