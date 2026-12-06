import { command, option } from "#nexus/cli";

export default command({
  name: "pnpm",
  description: "Manage the pnpm version of the project.",
  subcommands: [
    command({
      name: "upgrade",
      description: "Move the project to the latest pnpm within engrenage's pnpm range.",
      consider: "After upgrading engrenage, whose pnpm range may then allow a newer pnpm.",
      options: [
        option({
          name: "yes",
          type: "boolean",
          short: "y",
          description: "accept moving a newer pnpm back into the range",
          default: false,
        }),
      ],
      action() {
        return import("#bin/engrenage/pnpm/actions/upgrade.ts");
      },
    }),
  ],
});
