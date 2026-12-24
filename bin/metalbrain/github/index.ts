import { command, type CommandDeclaration } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { createLabels } from "#bin/metalbrain/github/labels";
import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands handling GitHub metadata, whose actions ask `host`
 * once they run.
 */
export function createGithub(host: CommandHost): CommandDeclaration {
  return command({
    name: "github",
    description: "Snapshot GitHub metadata and sync the current repository's labels.",
    subcommands: [
      command({
        name: "fetch",
        description: "Write the labels of every registered repository and the issue types and fields of their organizations to the committed GitHub snapshot.",
        annotations: [
          helpNotes({
            consider: "After labels, issue types or fields change on GitHub, to refresh the committed snapshot.",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/github/actions/fetch.ts");

          return run.bind(undefined, host);
        },
      }),
      createLabels(host),
    ],
  });
}
