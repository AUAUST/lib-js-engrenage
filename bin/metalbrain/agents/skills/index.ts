import { argument, command } from "#nexus/cli";

export default command({
  name: "skills",
  description: "Select and install shared agent skills.",
  consider: "When a project lacks a shared agent skill.",
  subcommands: [
    command({
      name: "add",
      description: "Install a shared agent skill by name.",
      consider: "When a project lacks a shared agent skill.",
      arguments: [
        argument({
          name: "name",
          description: "skill name, for example planning",
        }),
      ],
      action() {
        return import("#bin/metalbrain/agents/skills/actions/add.ts");
      },
    }),
  ],
  action() {
    return import("#bin/metalbrain/agents/skills/actions/add.ts");
  },
});
