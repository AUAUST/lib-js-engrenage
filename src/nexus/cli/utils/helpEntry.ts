import { join } from "@auaust/toolkit/array";

import { describeHelpPaths } from "#nexus/cli/utils/describeHelpPaths.ts";
import { describeHelpUsage } from "#nexus/cli/utils/describeHelpUsage.ts";
import { helpTree } from "#nexus/cli/utils/helpTree.ts";
import { listHelpRules } from "#nexus/cli/utils/listHelpRules.ts";
import {
  dataEntry,
  lineEntry,
  styled,
  tableEntry,
  titleEntry,
  type DataEntry,
  type ReportContent,
  type ReportSpan,
  type TableRow,
} from "#nexus/reports/index.ts";
import type { HelpArgument } from "#nexus/cli/types/HelpArgument.ts";
import type { HelpContract } from "#nexus/cli/types/HelpContract.ts";
import type { HelpFacts } from "#nexus/cli/types/HelpFacts.ts";
import type { HelpListing } from "#nexus/cli/types/HelpListing.ts";
import type { HelpOption } from "#nexus/cli/types/HelpOption.ts";

const columns = [{ align: "start" }, { align: "start" }] as const;

function describeRules(rules: readonly string[]): string {
  return rules.length === 0 ? "" : ` (${join(rules, "; ")})`;
}

function optionRow(option: HelpOption, depth: number): TableRow {
  return {
    cells: [
      option.flags,
      `${option.description ?? ""}${describeRules(listHelpRules(option))}`.trim(),
    ],
    depth,
  };
}

function argumentRow(argument: HelpArgument, depth: number): TableRow {
  return {
    cells: [
      argument.usage,
      `${argument.description ?? ""}${describeRules(listHelpRules(argument))}`.trim(),
    ],
    depth,
  };
}

function factRows(facts: HelpFacts, depth: number): TableRow[] {
  return [
    ...(facts.aliases.length > 0
      ? [{ cells: ["aliases", join(facts.aliases, ", ")], depth }]
      : []),
    ...facts.arguments.map((argument) => argumentRow(argument, depth)),
    ...facts.options.map((option) => optionRow(option, depth)),
    ...(facts.subcommands.length > 0
      ? [{ cells: ["commands", join(facts.subcommands, ", ")], depth }]
      : []),
  ];
}

function afterRows({ after }: HelpFacts, depth: number): TableRow[] {
  return after === undefined ? [] : [{ cells: ["", after], depth }];
}

function describeTitle(
  { paths, usage, description, kind, chainable }: HelpListing,
  program: string,
): ReportSpan[] {
  const named = paths.map((path) => {
    return path.length === 0 ? [program] : path;
  });

  return [
    styled("command", describeHelpPaths(named)),
    ...(usage === "" ? [] : [` ${usage}`]),
    ...(description === undefined ? [] : ["  ", styled("muted", description)]),
    ...(kind === "forwarding"
      ? [
          "  ",
          styled(
            "muted",
            "(passes every argument after its name as given, --help included; takes no run options and never chains)",
          ),
        ]
      : chainable
        ? []
        : [
            "  ",
            styled("muted", "(never chains, nor does any command below it)"),
          ]),
  ];
}

function listingEntry(listing: HelpListing, program: string): ReportContent {
  const rows = [
    ...factRows({ ...listing, aliases: [] }, 0),
    ...afterRows(listing, 0),
    ...listing.mounts.flatMap(({ paths, description = "", ...facts }) => {
      return [
        { cells: [`${describeHelpPaths(paths)}:`, description] },
        ...factRows(facts, 1),
        ...afterRows(facts, 1),
      ];
    }),
  ];

  const aliases = listing.aliases.length > 0
    ? [styled("muted", ` (aliases: ${join(listing.aliases, ", ")})`)]
    : [];

  const title = [...describeTitle(listing, program), ...aliases];

  return rows.length === 0
    ? titleEntry(title)
    : tableEntry({
        title,
        columns,
        rows,
      });
}

/**
 * The entry reporting a program's help: `contract` as data; for agents the usage
 * line, the run options, then each listing; for people its tree.
 *
 * @pure
 */
export function helpEntry(contract: HelpContract): DataEntry {
  const { program, runOptions, listings } = contract;

  return dataEntry(
    contract,
    [
      lineEntry(describeHelpUsage(program)),
      tableEntry({
        title: "Run options",
        columns,
        rows: runOptions.map((option) => optionRow(option, 0)),
      }),
      ...listings.map((listing) => listingEntry(listing, program)),
    ],
    { person: [helpTree(contract)] },
  );
}
