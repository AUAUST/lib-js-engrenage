import { command } from "#nexus/cli";

import issue from "#bin/metalbrain/planning/issue";
import walk from "#bin/metalbrain/planning/walk";

export default command({
  name: "planning",
  description: "Draft, publish and walk planned GitHub issues.",
  consider: "When reading, searching, drafting, commenting on or closing any GitHub issue, planned or not.",
  subcommands: [issue, walk],
});
