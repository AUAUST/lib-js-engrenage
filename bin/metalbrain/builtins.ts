import { defineLogGroup, search } from "#bin/metalbrain/logs";
import { logKinds } from "#metalbrain/logs/constants";
import { argument, command, type CommandDeclaration } from "#nexus/cli";

import agents from "#bin/metalbrain/agents";
import backlog from "#bin/metalbrain/backlog";
import github from "#bin/metalbrain/github";
import planning from "#bin/metalbrain/planning";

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
    consider: "When reading entries of several record kinds by ID.",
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
    consider: "When closing entries of several record kinds by ID at once.",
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
    consider: "When harvesting `@debt` markers, or reviewing those a change leaves.",
    action() {
      return import("#bin/metalbrain/actions/debt.ts");
    },
  }),
];

export default builtins;
