import { argument, command } from "@auaust/extendo";

export default command({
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
      action() {
        return import("#bin/metalbrain/agents/rules/actions/add.ts");
      },
    }),
  ],
  action() {
    return import("#bin/metalbrain/agents/rules/actions/add.ts");
  },
});
