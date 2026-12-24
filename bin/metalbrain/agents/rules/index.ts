import { argument, command, type CommandDeclaration } from "@auaust/extendo";

import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands installing shared rules, whose actions ask `host`
 * once they run.
 */
export function createRules(host: CommandHost): CommandDeclaration {
  return command({
    name: "rules",
    description: "Select and install shared agent rules.",
    subcommands: [
      command({
        name: "add",
        description: "Install a shared agent rule by name.",
        arguments: [
          argument({
            name: "name",
            description: "rule name, for example code-style",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/rules/actions/add.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
    async action() {
      const {
        default: run,
      } = await import("#bin/metalbrain/agents/rules/actions/add.ts");

      return run.bind(undefined, host);
    },
  });
}
