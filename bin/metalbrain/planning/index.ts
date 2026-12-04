import { command } from "#nexus/cli/index.ts";

import issue from "#bin/metalbrain/planning/issue/index.ts";
import walk from "#bin/metalbrain/planning/walk/index.ts";

export default command({
  name: "planning",
  description: "Draft, publish and walk planned GitHub issues.",
  subcommands: [issue, walk],
});
