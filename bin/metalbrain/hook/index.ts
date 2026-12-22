import { command } from "@auaust/extendo";
import { chainNotes } from "@auaust/extendo/chain";
import { helpNotes } from "@auaust/extendo/help";

import claude from "#bin/metalbrain/hook/claude";

export default command({
  name: "hook",
  description: "Run the metalbrain agent hooks, reading each runtime's hook payload from stdin.",
  scenario: "json",
  annotations: [
    chainNotes({ chainable: false }),
    helpNotes({ plumbing: true }),
  ],
  subcommands: [claude],
});
