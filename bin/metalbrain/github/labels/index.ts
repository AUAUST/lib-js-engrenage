import { command, option } from "#nexus/cli";

export default command({
  name: "labels",
  description: "Sync the current repository's labels with the config.",
  consider: "When the repository's labels must follow `github.labels`.",
  subcommands: [
    command({
      name: "sync",
      description: "Create and update the current repository's labels from `github.labels`, never deleting one.",
      consider: "After changing `github.labels`, to create and update the labels.",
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
      consider: "Only on the user's decision: deleting a label removes it from every issue.",
      action() {
        return import("#bin/metalbrain/github/labels/actions/prune.ts");
      },
    }),
  ],
});
