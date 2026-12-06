import { command } from "#nexus/cli";

import issue from "#bin/metalbrain/planning/issue";
import walk from "#bin/metalbrain/planning/walk";

export default command({
  name: "planning",
  description: "Draft, publish and walk planned GitHub issues.",
  consider: "When reading, drafting, publishing or walking planned GitHub issues.",
  subcommands: [issue, walk],
});
