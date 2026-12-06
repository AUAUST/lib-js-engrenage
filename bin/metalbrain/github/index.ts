import { command } from "#nexus/cli";

import labels from "#bin/metalbrain/github/labels";

export default command({
  name: "github",
  description: "Snapshot GitHub metadata and sync the current repository's labels.",
  consider: "When the GitHub snapshot or the repository's labels must follow GitHub or the config.",
  subcommands: [
    command({
      name: "fetch",
      description: "Write the labels of every registered repository and the issue types and fields of their organizations to the committed GitHub snapshot.",
      consider: "After labels, issue types or fields change on GitHub, to refresh the committed snapshot.",
      action() {
        return import("#bin/metalbrain/github/actions/fetch.ts");
      },
    }),
    labels,
  ],
});
