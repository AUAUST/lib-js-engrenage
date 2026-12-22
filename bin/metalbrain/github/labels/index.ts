import { command, option } from "#nexus/cli";
import { helpNotes } from "#nexus/program-extensions";

export default command({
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
      action() {
        return import("#bin/metalbrain/github/labels/actions/sync.ts");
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
      action() {
        return import("#bin/metalbrain/github/labels/actions/prune.ts");
      },
    }),
  ],
});
