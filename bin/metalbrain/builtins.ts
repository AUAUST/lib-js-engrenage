import {
  argument,
  command,
  option,
  type CommandDeclaration,
} from "@auaust/extendo";

import { createAgents } from "#bin/metalbrain/agents";
import { createBacklog } from "#bin/metalbrain/backlog";
import { createGithub } from "#bin/metalbrain/github";
import { createLogCommands, defineLogGroup } from "#bin/metalbrain/logs";
import { createPlanning } from "#bin/metalbrain/planning";
import { logKinds } from "#metalbrain/logs/constants";
import type { CommandHost } from "#metalbrain/commands";

/**
 * Lists the commands apart from the hooks, whose actions ask `host` once they run.
 */
export function listBuiltins(host: CommandHost): readonly CommandDeclaration[] {
  return [
    command({
      name: "sync",
      description: "Write every agent file the project's config calls for, naming each one changed, then check them, failing on any violation, and report what the project lacks.",
      options: [
        option({
          name: "check",
          type: "boolean",
          description: "write nothing, and fail on outdated files too, naming them",
          default: false,
        }),
        option({
          name: "settings",
          type: "boolean",
          description: "create .claude/settings.json when it is missing",
          default: false,
        }),
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/sync.ts");

        return run.bind(undefined, host);
      },
    }),
    createAgents(host),
    createPlanning(host),
    createGithub(host),
    createBacklog(host),
    ...logKinds.map((kind) => {
      return defineLogGroup(host, kind);
    }),
    createLogCommands(host).search,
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
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/show.ts");

        return run.bind(undefined, host);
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
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/close.ts");

        return run.bind(undefined, host);
      },
    }),
    command({
      name: "debt",
      description: "List the @debt markers of the project.",
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/debt.ts");

        return run.bind(undefined, host);
      },
    }),
  ];
}
