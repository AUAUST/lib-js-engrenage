import { command } from "#nexus/cli/index.ts";

import claude from "#bin/metalbrain/hook/claude/index.ts";

export default command({
  name: "hook",
  description: "Run the metalbrain agent hooks, reading each runtime's hook payload from stdin.",
  scenario: "json",
  chainable: false,
  subcommands: [claude],
});
