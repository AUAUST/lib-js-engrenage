import {
  forwardingCommand,
  type ForwardingCommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { ruff } from "#tools/ruff/constants";

/**
 * The `ruff` command, passing its arguments to the Python project's Ruff.
 */
export function createRuffCommand(): ForwardingCommandDeclaration {
  return forwardingCommand({
    name: ruff,
    description: "Run Ruff, the Python formatter and linter, through uv with the arguments as given.",
    annotations: [
      helpNotes({
        consider: "To format or lint Python code, from the Python project's directory.",
      }),
    ],
    async action() {
      const { runPythonTool } = await import("#tools/uv");

      return async (args: readonly string[]) => runPythonTool(ruff, args);
    },
  });
}
