import {
  forwardingCommand,
  type ForwardingCommandDeclaration,
} from "#nexus/cli";
import { helpNotes } from "#nexus/program-extensions";
import { ty } from "#tools/ty/constants";

/**
 * The `ty` command, passing its arguments to the Python project's ty.
 */
export function createTyCommand(): ForwardingCommandDeclaration {
  return forwardingCommand({
    name: ty,
    description: "Run ty, the Python type checker, through uv with the arguments as given.",
    annotations: [
      helpNotes({
        consider: "To type-check Python code, from the Python project's directory.",
      }),
    ],
    async action() {
      const { runPythonTool } = await import("#tools/uv");

      return async (args: readonly string[]) => runPythonTool(ty, args);
    },
  });
}
