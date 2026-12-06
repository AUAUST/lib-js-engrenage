import { command } from "#nexus/cli";

import claude from "#bin/metalbrain/hook/claude";

export default command({
  name: "hook",
  description: "Run the metalbrain agent hooks, reading each runtime's hook payload from stdin.",
  scenario: "json",
  chainable: false,
  plumbing: true,
  subcommands: [claude],
});
