import { command, option, type CommandDeclaration } from "@auaust/extendo";

import type { CommandHost } from "#batiment/context";

/**
 * Declares batiment's program, whose commands call `loadHost` only once they
 * run, never to show their help.
 *
 * @effectful
 */
export function createBatiment(
  loadHost: () => Promise<CommandHost>,
): CommandDeclaration {
  return command({
    name: "batiment",
    description: "Walk the project structure and report how batiment classifies it.",
    subcommands: [
      command({
        name: "map",
        description: "Print how batiment classifies the project directories.",
        options: [
          option({
            name: "check",
            type: "boolean",
            description: "exit non-zero on any error diagnostic",
            default: false,
          }),
        ],
        async action({ check }) {
          const { default: map } = await import("#bin/batiment/actions/map.ts");

          return map({ check, loadHost });
        },
      }),
    ],
  });
}
