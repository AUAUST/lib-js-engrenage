import { isNotUndefined } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

import { describeHelpPaths } from "#nexus/cli/utils/describeHelpPaths.ts";
import { describeHelpUsage } from "#nexus/cli/utils/describeHelpUsage.ts";
import { listHelpRules } from "#nexus/cli/utils/listHelpRules.ts";
import {
  styled,
  treeEntry,
  type ReportField,
  type ReportSpan,
  type TreeEntry,
  type TreeNode,
} from "#nexus/reports/index.ts";
import type { HelpArgument } from "#nexus/cli/types/HelpArgument.ts";
import type { HelpContract } from "#nexus/cli/types/HelpContract.ts";
import type { HelpFacts } from "#nexus/cli/types/HelpFacts.ts";
import type { HelpListing } from "#nexus/cli/types/HelpListing.ts";
import type { HelpMount } from "#nexus/cli/types/HelpMount.ts";
import type { HelpOption } from "#nexus/cli/types/HelpOption.ts";

function joinLines(lines: readonly (readonly ReportSpan[])[]): ReportSpan[] {
  return lines.flatMap((line, index) => {
    return index === 0 ? line : ["\n", ...line];
  });
}

function splitFlags(flags: string): {
  flag: string;
  placeholder?: string;
} {
  const [flag = flags, placeholder] = flags.split(/ (?=[<[])/u);

  return placeholder === undefined ? { flag } : { flag, placeholder };
}

function stripBrackets(usage: string): string {
  return usage.replace(/^<(.*)>$|^\[(.*)\]$/u, "$1$2");
}

function toTrailer(rules: readonly string[]): string | undefined {
  return rules.length === 0 ? undefined : join(rules, " · ");
}

function optionField(option: HelpOption): ReportField {
  const { flag, placeholder } = splitFlags(option.flags);

  const trailer = toTrailer(listHelpRules(option));

  return {
    name: [
      styled("command", flag),
      ...(placeholder === undefined
        ? []
        : [" ", styled("muted", placeholder.replace(/^<(.*)>$/u, "$1"))]),
    ],
    value: option.description ?? "",
    role: "content",
    ...(trailer !== undefined && { trailer }),
  };
}

function argumentField(argument: HelpArgument): ReportField {
  const trailer = toTrailer(listHelpRules(argument));

  return {
    name: [styled("command", stripBrackets(argument.usage))],
    value: argument.description ?? "",
    role: "content",
    ...(trailer !== undefined && { trailer }),
  };
}

function section(
  label: string,
  fields: readonly ReportField[],
): TreeNode | undefined {
  return fields.length === 0
    ? undefined
    : {
        label,
        heading: true,
        fields,
        children: [],
      };
}

/**
 * The sections stating `facts` for a person, its closing text ending the last
 * section of fields, returned apart when it has none.
 *
 * @pure
 */
function describeSections(facts: HelpFacts): {
  sections: TreeNode[];
  note?: ReportSpan;
} {
  const sections = [
    section("arguments", facts.arguments.map(argumentField)),
    section("options", facts.options.map(optionField)),
  ].filter(isNotUndefined);

  const note = facts.after === undefined
    ? undefined
    : styled("muted", facts.after);

  const last = sections.at(-1);

  const commands = facts.subcommands.length === 0
    ? []
    : [
        {
          label: "commands",
          heading: true,
          text: facts.subcommands.flatMap((name, index): ReportSpan[] => {
            const command = styled("command", name);

            return index === 0 ? [command] : [", ", command];
          }),
          children: [],
        },
      ];

  if (note === undefined || last === undefined) {
    return {
      sections: [...sections, ...commands],
      ...(note !== undefined && { note }),
    };
  }

  return {
    sections: [
      ...sections.slice(0, -1),
      { ...last, text: [note] },
      ...commands,
    ],
  };
}

function describeAliases(aliases: readonly string[]): ReportSpan[][] {
  return aliases.length === 0
    ? []
    : [[styled("muted", `aliases: ${join(aliases, ", ")}`)]];
}

function mountNode({ paths, description = "", ...facts }: HelpMount): TreeNode {
  const { sections, note } = describeSections(facts);

  const lines = [
    ...describeAliases(facts.aliases),
    ...(note === undefined ? [] : [[note]]),
  ];

  return {
    tag: describeHelpPaths(paths),
    label: description,
    heading: true,
    ...(lines.length > 0 && { text: joinLines(lines) }),
    children: sections,
  };
}

function describeChaining({ kind, chainable }: HelpListing): ReportSpan[][] {
  if (kind === "forwarding") {
    return [
      [
        styled(
          "muted",
          "passes every argument after its name as given, --help included; takes no run options and never chains",
        ),
      ],
    ];
  }

  return chainable
    ? []
    : [[styled("muted", "never chains, nor does any command below it")]];
}

function runOptionsNode(
  { program, runOptions }: HelpContract,
  isRoot: boolean,
): TreeNode {
  if (isRoot) {
    return {
      label: "run options",
      heading: true,
      fields: runOptions.map(optionField),
      text: [styled("muted", describeHelpUsage(program))],
      children: [],
    };
  }

  const flags = runOptions.map(({ flags: written }) => {
    return splitFlags(written).flag.split(", ").at(-1) ?? written;
  });

  return {
    label: "run options",
    heading: true,
    text: [
      styled("command", join(flags, " ")),
      "  ",
      styled("muted", `full contract: ${program} --help`),
    ],
    children: [],
  };
}

function listingNode(
  listing: HelpListing,
  contract: HelpContract,
  isFirst: boolean,
): TreeNode {
  const { program } = contract;

  const isRoot = listing.paths.some((path) => {
    return path.length === 0;
  });

  const named = listing.paths.map((path) => {
    return path.length === 0 ? [program] : [program, ...path];
  });

  const { sections, note } = describeSections(listing);

  const usage = [
    styled("command", describeHelpPaths(named)),
    ...(listing.usage === "" ? [] : [" ", styled("muted", listing.usage)]),
  ];

  return {
    tag: isRoot ? program : describeHelpPaths(listing.paths),
    label: listing.description ?? "",
    heading: true,
    text: joinLines([
      usage,
      ...describeAliases(listing.aliases),
      ...describeChaining(listing),
      ...(note === undefined ? [] : [[note]]),
    ]),
    children: [
      ...sections,
      ...listing.mounts.map(mountNode),
      ...(isFirst && listing.kind !== "forwarding"
        ? [runOptionsNode(contract, isRoot)]
        : []),
    ],
  };
}

/**
 * The tree a person reads `contract` through: per listing its usage and
 * sections, the first closing with the run options, listed in full only at
 * the program's root.
 *
 * @pure
 */
export function helpTree(contract: HelpContract): TreeEntry {
  return treeEntry(
    contract.listings.map((listing, index) => {
      return listingNode(listing, contract, index === 0);
    }),
  );
}
