import {
  argument,
  command,
  CommandUsageError,
  option,
  type CommandDeclaration,
  type CommandPath,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";
import { assemble } from "@auaust/toolkit/array";
import { cache } from "@auaust/toolkit/function";

import { parsePointInTime } from "#metalbrain/records/time";
import type { CommandHost } from "#metalbrain/commands";

export const full = option({
  name: "full",
  type: "boolean",
  description: "print each entry in full, as `show` prints it",
  default: false,
});

function parseWhen(text: string): Date {
  const when = parsePointInTime(text, new Date());

  if (when === undefined) {
    throw new CommandUsageError(
      "Expected a duration back from now, as `<n>h`, `<n>d` or `<n>w`, or an ISO 8601 date or date-time.",
    );
  }

  return when;
}

export const since = option({
  name: "since",
  type: "string",
  placeholder: "when",
  description: "only entries created at or after <when>: `<n>h`, `<n>d` or `<n>w` ago, or an ISO 8601 date or date-time",
  parse: parseWhen,
});

export const until = option({
  name: "until",
  type: "string",
  placeholder: "when",
  description: "only entries created at or before <when>: `<n>h`, `<n>d` or `<n>w` ago, or an ISO 8601 date or date-time",
  parse: parseWhen,
});

/**
 * The commands every record group may hold, whose actions ask `host` once they
 * run, declared once per host as help groups the groups sharing them.
 */
export const createLogCommands = cache((host: CommandHost) => {
  return {
    search: command({
      name: "search",
      description: "Rank entries against a query; at the top level, across every record kind.",
      arguments: [
        argument({
          name: "query",
          description: "the query in GitHub code search syntax, its arguments joined by spaces; `field:value` filters by an entry field",
          optional: true,
          variadic: true,
        }),
      ],
      options: [
        since,
        until,
        async () => {
          const {
            default: listOptions,
          } = await import("#bin/metalbrain/actions/searchOptions.ts");

          return listOptions();
        },
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/search.ts");

        return run.bind(undefined, host);
      },
      parse(words, options, { path }) {
        return [words, options, path.at(-2), options];
      },
    }),
    merge: command({
      name: "merge",
      description: "Remove a new entry recording what another does, and tap the kept one.",
      annotations: [
        helpNotes({
          consider: "When `add` lists a similar entry recording the same thing; `add` prints this command for each one it lists.",
        }),
      ],
      arguments: [
        argument({ name: "new-id", description: "the entry to remove" }),
        argument({ name: "kept-id", description: "the entry to keep and tap" }),
      ],
      options: [
        option({
          name: "note",
          type: "string",
          placeholder: "text",
          description: "the tap's note, on one line; defaults to the removed entry's title or subject",
        }),
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/actions/merge.ts");

        return run.bind(undefined, host);
      },
      parse(removed, kept, { note }, { path }) {
        return [removed, kept, note, path.at(-2) ?? ""];
      },
    }),
    tap: command({
      name: "tap",
      description: "Record that entries mattered again, none when an ID is unknown.",
      arguments: [
        argument({
          name: "ids",
          description: "the entries' IDs",
          variadic: true,
          separator: ",",
        }),
      ],
      options: [
        option({
          name: "note",
          type: "string",
          placeholder: "text",
          description: "context the entries lack, on one line",
        }),
      ],
      async action() {
        const { default: run } = await import("#bin/metalbrain/actions/tap.ts");

        return run.bind(undefined, host);
      },
      parse(ids, { note }, { path }) {
        return [ids, note, path.at(-2) ?? ""];
      },
    }),
    add: command({
      name: "add",
      description: "Add an entry and print its ID.",
      options: [
        option({
          name: "keywords",
          type: "string",
          placeholder: "keywords",
          description: "extra terms for the similar-entry search, not stored",
          multiple: true,
          separator: ",",
        }),
        async (path: CommandPath) => {
          const {
            default: listFieldOptions,
          } = await import("#bin/metalbrain/logs/actions/fieldOptions.ts");

          return listFieldOptions(path);
        },
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/logs/actions/add.ts");

        return run.bind(undefined, host);
      },
      parse(options, { path }) {
        return [path.at(-2) ?? "", options, options.keywords ?? []];
      },
    }),
    list: command({
      name: "list",
      description: "List the entries.",
      options: [
        full,
        since,
        until,
        async (path: CommandPath) => {
          const {
            default: listFilterOptions,
          } = await import("#bin/metalbrain/logs/actions/filterOptions.ts");

          return listFilterOptions(path);
        },
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/logs/actions/list.ts");

        return run.bind(undefined, host);
      },
      parse(options, { path }) {
        const { full: printsFull, ...period } = options;

        return [path.at(-2) ?? "", options, printsFull, period];
      },
    }),
    show: command({
      name: "show",
      description: "Print entries in full.",
      arguments: [
        argument({
          name: "ids",
          description: "the entries' IDs",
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
      parse(ids, { path }) {
        return [ids, path.at(-2) ?? ""];
      },
    }),
    update: command({
      name: "update",
      description: "Replace or remove fields of an entry.",
      annotations: [
        helpNotes({
          consider: "After a merge, which keeps of the removed entry only its title or subject, as the tap's note.",
        }),
      ],
      arguments: [argument({ name: "id", description: "the entry's ID" })],
      options: [
        async (path: CommandPath) => {
          const {
            default: listFieldOptions,
          } = await import("#bin/metalbrain/logs/actions/fieldOptions.ts");

          return listFieldOptions(path);
        },
      ],
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/logs/actions/update.ts");

        return run.bind(undefined, host);
      },
      parse(id, options, { path }) {
        return [path.at(-2) ?? "", id, options];
      },
    }),
    close: command({
      name: "close",
      description: "Remove entries, none when an ID is unknown.",
      arguments: [
        argument({
          name: "ids",
          description: "the entries' IDs",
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
      parse(ids, { path }) {
        return [ids, path.at(-2) ?? ""];
      },
    }),
    stats: command({
      name: "stats",
      description: "Count the entries per subject, flagging recurring subjects.",
      async action() {
        const {
          default: run,
        } = await import("#bin/metalbrain/logs/actions/stats.ts");

        return run.bind(undefined, host);
      },
      parse({ path }) {
        return [path.at(-2) ?? ""];
      },
    }),
  };
});

export function defineLogGroup(
  host: CommandHost,
  {
    name,
    taps,
  }: {
    name: string;
    taps?: boolean;
  },
): CommandDeclaration {
  const commands = createLogCommands(host);

  return command({
    name,
    description: `Manage the ${name} log's entries.`,
    subcommands: assemble(
      [commands.add, commands.list, commands.search, commands.show],
      taps === true && [commands.tap, commands.merge],
      [commands.update, commands.close, commands.stats],
    ),
  });
}
