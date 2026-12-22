import { assemble } from "@auaust/toolkit/array";

import { parsePointInTime } from "#foundation/time";
import {
  argument,
  command,
  CommandUsageError,
  option,
  type CommandDeclaration,
  type CommandPath,
} from "#nexus/cli";
import { helpNotes } from "#nexus/program-extensions";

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

export const search = command({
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
  action() {
    return import("#bin/metalbrain/actions/search.ts");
  },
  parse(words, period, { path, options }) {
    return [words, options, path.at(-2), period];
  },
});

export const merge = command({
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
  action() {
    return import("#bin/metalbrain/actions/merge.ts");
  },
  parse(removed, kept, { note }, { path }) {
    return [removed, kept, note, path.at(-2) ?? ""];
  },
});

export const tap = command({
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
  action() {
    return import("#bin/metalbrain/actions/tap.ts");
  },
  parse(ids, { note }, { path }) {
    return [ids, note, path.at(-2) ?? ""];
  },
});

const add = command({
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
  action() {
    return import("#bin/metalbrain/logs/actions/add.ts");
  },
  parse({ keywords = [] }, { path, options }) {
    return [path.at(-2) ?? "", options, keywords];
  },
});

const list = command({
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
  action() {
    return import("#bin/metalbrain/logs/actions/list.ts");
  },
  parse({ full: printsFull, ...period }, { path, options }) {
    return [path.at(-2) ?? "", options, printsFull, period];
  },
});

const show = command({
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
  action() {
    return import("#bin/metalbrain/actions/show.ts");
  },
  parse(ids, { path }) {
    return [ids, path.at(-2) ?? ""];
  },
});

const update = command({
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
  action() {
    return import("#bin/metalbrain/logs/actions/update.ts");
  },
  parse(id, _options, { path, options }) {
    return [path.at(-2) ?? "", id, options];
  },
});

const close = command({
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
  action() {
    return import("#bin/metalbrain/actions/close.ts");
  },
  parse(ids, { path }) {
    return [ids, path.at(-2) ?? ""];
  },
});

const stats = command({
  name: "stats",
  description: "Count the entries per subject, flagging recurring subjects.",
  action() {
    return import("#bin/metalbrain/logs/actions/stats.ts");
  },
  parse({ path }) {
    return [path.at(-2) ?? ""];
  },
});

export function defineLogGroup({
  name,
  taps,
}: {
  name: string;
  taps?: boolean;
}): CommandDeclaration {
  return command({
    name,
    description: `Manage the ${name} log's entries.`,
    subcommands: assemble(
      [add, list, search, show],
      taps === true && [tap, merge],
      [update, close, stats],
    ),
  });
}
