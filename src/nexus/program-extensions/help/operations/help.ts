import { annotation, argument, command, extension, option } from "#nexus/cli";
import type { ChainNotes } from "#nexus/program-extensions/chain";

/**
 * The extension printing the contract of commands: on `--help`, through the
 * `help` command of a root group, and with the error of a group given no command.
 */
export const help = extension({
  name: "help",
  options: [
    option({
      name: "plumbing",
      type: "boolean",
      description: "with --help, also list the plumbing commands, which serve other programs",
    }),
    option({
      name: "help",
      type: "boolean",
      short: "h",
      description: "print the contract of every command under the path it follows",
    }),
  ],
  commands: command({
    name: "help",
    description: "print the contract of every command under <path>, the whole program without one",
    arguments: [
      argument({
        name: "path",
        description: "the names of a command path",
        optional: true,
        variadic: true,
      }),
    ],
    annotations: [annotation<ChainNotes>("chain").write({ chainable: false })],
    action() {
      return import("#nexus/program-extensions/help/operations/printPathHelp.ts");
    },
  }),
  takeOver: {
    options: ["help"],
    answersFailure({ unnamed }) {
      return unnamed;
    },
    engine() {
      return import("#nexus/program-extensions/help/operations/printReachedHelp.ts");
    },
  },
});
