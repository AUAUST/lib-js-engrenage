import { argument, command, CommandUsageError, option } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { full, merge, search, since, tap, until } from "#bin/metalbrain/logs";
import { facts, leads } from "#metalbrain/records/constants";

function pickForm(
  name: string,
  positional: string | undefined,
  flagged: string | undefined,
) {
  if (
    positional !== undefined &&
    flagged !== undefined &&
    positional !== flagged
  ) {
    throw new CommandUsageError(
      `The ${name} is given both as an argument, \`${positional}\`, and as --${name}, \`${flagged}\`: give it once`,
    );
  }

  return positional ?? flagged;
}

function requireForm(
  name: string,
  positional: string | undefined,
  flagged: string | undefined,
) {
  const value = pickForm(name, positional, flagged);

  if (value === undefined) {
    throw new CommandUsageError(
      `missing the ${name}: give it as an argument or as --${name}`,
    );
  }

  return value;
}

const fieldOptions = [
  option({
    name: "sites",
    type: "string",
    placeholder: "sites",
    description: "sites, comma-separated or one per --sites: `<path>`, `<path>:<line>` or `<path>:<start>-<end>` from the project root, naming an existing file or directory; issues as any issue reference: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` or their URL; whole repositories as `<owner>/<repo>` or their URL",
    multiple: true,
    separator: ",",
  }),
  option({
    name: "why",
    type: "string",
    placeholder: "text",
    description: "context",
    multiple: true,
  }),
  option({
    name: "want",
    type: "string",
    placeholder: "text",
    description: "expected outcome",
    multiple: true,
  }),
  option({
    name: "done",
    type: "string",
    placeholder: "text",
    description: "completion or obsolescence condition",
    multiple: true,
  }),
  option({
    name: "facts",
    type: "string",
    placeholder: "fact",
    description: facts.description,
    multiple: true,
  }),
  option({
    name: "leads",
    type: "string",
    placeholder: "lead",
    description: leads.description,
    multiple: true,
  }),
] as const;

export default command({
  name: "backlog",
  description: "Manage the backlog's categories and entries.",
  annotations: [
    helpNotes({
      consider: "To keep findings and deferred work no issue tracks, for later sessions to take up.",
    }),
  ],
  subcommands: [
    command({
      name: "categories",
      description: "List the backlog categories with their purposes.",
      annotations: [
        helpNotes({
          consider: "Before adding an entry, which `add` files under an existing category.",
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/categories.ts");
      },
    }),
    command({
      name: "list",
      description: "List the backlog entries.",
      arguments: [
        argument({
          name: "category",
          description: "list only this category's entries; or give --category",
          optional: true,
        }),
      ],
      options: [
        option({
          name: "category",
          type: "string",
          placeholder: "name",
          description: "list only this category's entries; or give it as the argument",
        }),
        full,
        since,
        until,
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/list.ts");
      },
      parse(
        positional,
        { category, full: printsFull, ...period },
        _invocation,
      ) {
        return [pickForm("category", positional, category), printsFull, period];
      },
    }),
    search,
    command({
      name: "show",
      description: "Print backlog entries in full.",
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
      parse(ids, _invocation) {
        return [ids, "backlog"];
      },
    }),
    tap,
    merge,
    command({
      name: "create",
      description: "Create an empty backlog category.",
      annotations: [
        helpNotes({ consider: "When no backlog category owns a finding." }),
      ],
      options: [
        option({
          name: "category",
          type: "string",
          placeholder: "name",
          description: "lowercase words joined by dashes",
          required: true,
        }),
        option({
          name: "purpose",
          type: "string",
          placeholder: "text",
          description: "the product or behavior the category owns",
          required: true,
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/create.ts");
      },
      parse({ category, purpose }, _invocation) {
        return [category, purpose];
      },
    }),
    command({
      name: "add",
      description: "Add a backlog entry and print its ID.",
      arguments: [
        argument({
          name: "category",
          description: "an existing category's name; or give --category",
          optional: true,
        }),
        argument({
          name: "title",
          description: "the problem or need; or give --title",
          optional: true,
        }),
      ],
      options: [
        option({
          name: "category",
          type: "string",
          placeholder: "name",
          description: "an existing category's name; or give it as the first argument",
        }),
        option({
          name: "title",
          type: "string",
          placeholder: "title",
          description: "the problem or need; or give it as the second argument",
        }),
        ...fieldOptions,
        option({
          name: "keywords",
          type: "string",
          placeholder: "keywords",
          description: "extra terms for the similar-entry search, not stored",
          multiple: true,
          separator: ",",
        }),
      ],
      annotations: [
        helpNotes({
          async after() {
            const {
              default: describeWordCaps,
            } = await import("#bin/metalbrain/backlog/actions/wordCapHelp.ts");

            return describeWordCaps();
          },
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/add.ts");
      },
      parse(
        positionalCategory,
        positionalTitle,
        { category, title, ...fields },
        _invocation,
      ) {
        return [
          requireForm("category", positionalCategory, category),
          requireForm("title", positionalTitle, title),
          fields,
        ];
      },
    }),
    command({
      name: "update",
      description: "Replace or remove fields of a backlog entry.",
      arguments: [argument({ name: "id", description: "the entry's ID" })],
      options: [
        option({
          name: "title",
          type: "string",
          placeholder: "title",
          description: "the problem or need",
        }),
        ...fieldOptions,
        option({
          name: "unset",
          type: "string",
          placeholder: "field",
          description: "fields to remove: `sites`, `why`, `want`, `done`, `facts` or `leads`",
          default: [],
          multiple: true,
          separator: ",",
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/update.ts");
      },
      parse(id, options, _invocation) {
        return [id, options];
      },
    }),
    command({
      name: "move",
      description: "Move a backlog entry to another category, keeping its ID; deletes a category left empty.",
      arguments: [argument({ name: "id", description: "the entry's ID" })],
      options: [
        option({
          name: "category",
          type: "string",
          placeholder: "name",
          description: "an existing category's name",
          required: true,
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/move.ts");
      },
      parse(id, { category }, _invocation) {
        return [id, category];
      },
    }),
    command({
      name: "relocate",
      description: "Rewrite the backlog sites under a moved file or directory to its new path.",
      arguments: [
        argument({
          name: "old",
          description: "the file's or directory's former path from the project root",
        }),
        argument({
          name: "new",
          description: "its new path from the project root",
        }),
      ],
      action() {
        return import("#bin/metalbrain/backlog/actions/relocate.ts");
      },
    }),
    command({
      name: "close",
      description: "Remove backlog entries, none when an ID is unknown; deletes a category left empty.",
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
      parse(ids, _invocation) {
        return [ids, "backlog"];
      },
    }),
  ],
});
