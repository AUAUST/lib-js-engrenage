import { command, option, type CommandDeclaration } from "#nexus/cli/index.ts";

const builtins: readonly CommandDeclaration[] = [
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
    action() {
      return import("#bin/batiment/actions/map.ts");
    },
  }),
];

export default builtins;
