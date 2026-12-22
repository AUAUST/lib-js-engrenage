import {
  forwardingCommand,
  type ForwardingCommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { uv } from "#tools/uv/constants";

/**
 * The `uv` command, passing its arguments to uv as given.
 */
export function createUvCommand(): ForwardingCommandDeclaration {
  return forwardingCommand({
    name: uv,
    description: "Run uv, the runner of Python projects, with the arguments as given.",
    annotations: [
      helpNotes({
        consider: "To run a Python project or its tools, from the project's directory.",
      }),
    ],
    async action() {
      const { runUv } = await import("#tools/uv/operations/runUv.ts");

      return runUv;
    },
  });
}
