import { command, option } from "#nexus/cli";

export default command({
  name: "pnpm",
  description: "Manage the pnpm version of the project.",
  consider: "When the project's pnpm version must change.",
  subcommands: [
    command({
      name: "upgrade",
      description: "Move the project to the latest pnpm within engrenage's pnpm range.",
      consider: "When the project should move to a newer pnpm, such as after engrenage widens its pnpm range.",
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
