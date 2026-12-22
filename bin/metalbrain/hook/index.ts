import { command } from "#nexus/cli";
import { helpNotes } from "#nexus/program-extensions";

import claude from "#bin/metalbrain/hook/claude";

export default command({
  name: "hook",
  description: "Run the metalbrain agent hooks, reading each runtime's hook payload from stdin.",
  scenario: "json",
  chainable: false,
  annotations: [helpNotes({ plumbing: true })],
  subcommands: [claude],
});
