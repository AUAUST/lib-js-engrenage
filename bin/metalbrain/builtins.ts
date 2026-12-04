import { defineLogGroup, search } from "#bin/metalbrain/logs/index.ts";
import { logKinds } from "#metalbrain/logs/constants.ts";
import {
  argument,
  command,
  type CommandDeclaration,
} from "#nexus/cli/index.ts";

import agents from "#bin/metalbrain/agents/index.ts";
import backlog from "#bin/metalbrain/backlog/index.ts";
import github from "#bin/metalbrain/github/index.ts";
import planning from "#bin/metalbrain/planning/index.ts";

const builtins: readonly CommandDeclaration[] = [
  agents,
  planning,
  github,
  backlog,
  ...logKinds.map((kind) => {
    return defineLogGroup(kind);
  }),
  search,
  command({
    name: "show",
    description: "Print entries of any record kind in full.",
    arguments: [
      argument({
        name: "ids",
        description: "the entries' IDs of any kinds",
        variadic: true,
        separator: ",",
      }),
    ],
    action() {
      return import("#bin/metalbrain/actions/show.ts");
    },
  }),
  command({
    name: "close",
    description: "Remove entries of any record kind, none when an ID is unknown.",
    arguments: [
      argument({
        name: "ids",
        description: "the entries' IDs of any kinds",
        variadic: true,
        separator: ",",
      }),
    ],
    action() {
      return import("#bin/metalbrain/actions/close.ts");
    },
  }),
  command({
    name: "debt",
    description: "List the @debt markers of the project.",
    action() {
      return import("#bin/metalbrain/actions/debt.ts");
    },
  }),
];

export default builtins;
