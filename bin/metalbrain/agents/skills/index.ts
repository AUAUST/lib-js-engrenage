import { argument, command, type CommandDeclaration } from "@auaust/extendo";

import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands installing shared skills, whose actions ask `host`
 * once they run.
 */
export function createSkills(host: CommandHost): CommandDeclaration {
  return command({
    name: "skills",
    description: "Select and install shared agent skills.",
    subcommands: [
      command({
        name: "add",
        description: "Install a shared agent skill by name.",
        arguments: [
          argument({
            name: "name",
            description: "skill name, for example planning",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/skills/actions/add.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
    async action() {
      const {
        default: run,
      } = await import("#bin/metalbrain/agents/skills/actions/add.ts");

      return run.bind(undefined, host);
    },
  });
}
