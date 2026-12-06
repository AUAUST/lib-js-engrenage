import { argument, command } from "#nexus/cli";

export default command({
  name: "rules",
  description: "Select and install shared agent rules.",
  consider: "When a project lacks a shared agent rule.",
  subcommands: [
    command({
      name: "add",
      description: "Install a shared agent rule by name.",
      consider: "When a project lacks a shared agent rule.",
      arguments: [
        argument({
          name: "name",
          description: "rule name, for example code-style",
        }),
      ],
      action() {
        return import("#bin/metalbrain/agents/rules/actions/add.ts");
      },
    }),
  ],
  action() {
    return import("#bin/metalbrain/agents/rules/actions/add.ts");
  },
});
