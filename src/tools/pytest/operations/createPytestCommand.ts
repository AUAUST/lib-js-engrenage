import {
  forwardingCommand,
  type ForwardingCommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { pytest, pytestVersion } from "#tools/pytest/constants";

/**
 * The `pytest` command, passing its arguments to the Python project's pytest.
 */
export function createPytestCommand(): ForwardingCommandDeclaration {
  return forwardingCommand({
    name: pytest,
    description: "Run pytest, the Python test runner, through uv with the arguments as given.",
    annotations: [
      helpNotes({
        consider: "To run Python tests, from the Python project's directory.",
      }),
    ],
    async action() {
      const { runPythonTool } = await import("#tools/uv");

      return async (args: readonly string[]) => {
        return runPythonTool(pytest, args, { version: pytestVersion });
      };
    },
  });
}
