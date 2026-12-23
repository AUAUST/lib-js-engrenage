import { assemble } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import {
  countWords,
  listBlocks,
  type MarkdownBlock,
  type MarkdownItem,
} from "#foundation/markdown";
import {
  chainSeparator,
  entrySectionLeadLimit,
  entrySections,
  entrySubsectionLeadLimit,
  entryWordLimit,
  sectionEntryLimit,
  sectionWordLimit,
} from "#metalbrain/planning/issues/contract/constants";
import type {
  IssueFinding,
  ParsedIssueBody,
} from "#metalbrain/planning/issues/contract/types";

const subsectionDepth = 3;

function isEntries({ kind }: MarkdownBlock) {
  return kind === "list" || kind === "table";
}

interface EntryGroup {
  readonly heading: string | undefined;
  readonly depth: number;
  readonly blocks: MarkdownBlock[];
}

function splitGroups(blocks: readonly MarkdownBlock[]) {
  const groups: EntryGroup[] = [
    {
      heading: undefined,
      depth: 2,
      blocks: [],
    },
  ];

  for (const block of blocks) {
    if (block.kind === "heading" && block.depth >= subsectionDepth) {
      groups.push({
        heading: block.name,
        depth: block.depth,
        blocks: [],
      });
    } else {
      groups.at(-1)?.blocks.push(block);
    }
  }

  return groups;
}

function holdsEntry(groups: readonly EntryGroup[], index: number) {
  const depth = groups[index]?.depth ?? 0;

  for (const [offset, group] of groups.slice(index).entries()) {
    if (offset > 0 && group.depth <= depth) {
      return false;
    }

    if (group.blocks.some(isEntries)) {
      return true;
    }
  }

  return false;
}

function checkGroup(content: string, group: EntryGroup, entry: string) {
  const messages = new Set<string>();

  const limit = group.heading === undefined
    ? entrySectionLeadLimit
    : entrySubsectionLeadLimit;

  let entered = false;
  let lead = false;

  for (const block of group.blocks) {
    if (isEntries(block)) {
      entered = true;
    } else if (block.kind === "paragraph" && entered) {
      messages.add(
        `holds prose after its first entry: make it an entry, ${entry}, or indent it under the entry it belongs to.`,
      );
    } else if (block.kind === "paragraph" && lead) {
      messages.add(
        `holds more than one paragraph before its first entry: keep one lead paragraph and make the rest entries, each ${entry}.`,
      );
    } else if (block.kind === "paragraph") {
      lead = true;

      const length = [...content.slice(block.start, block.end)].length;

      if (length > limit) {
        messages.add(
          `opens with a lead of ${length} characters, over ${limit}: cut it to general grounding and move what it settles into entries, each ${entry}.`,
        );
      }
    } else if (block.kind !== "code") {
      messages.add(
        `holds a block other than a list, a table, a lead paragraph or a code block: rewrite it as entries, each ${entry}.`,
      );
    }
  }

  return messages;
}

const entryMarkerPattern = /^(?:[-*+]|\d+[.)])\s+/;

function countEntryWords(content: string, { start, end, items }: MarkdownItem) {
  let text = "";
  let from = start;

  for (const nested of items) {
    text += content.slice(from, nested.start);
    from = nested.end;
  }

  text += content.slice(from, end);

  return countWords(text.replace(entryMarkerPattern, "").replaceAll("|", " "));
}

function checkEntryWords(
  content: string,
  items: readonly MarkdownItem[],
  entry: string,
  path = "",
): string[] {
  return items.flatMap((item, index) => {
    const label = `${path}${index + 1}`;
    const words = countEntryWords(content, item);

    const own = words > entryWordLimit
      ? [
          `entry ${label} runs ${words} words, over ${entryWordLimit}: trim its verbosity first, then split what remains into separate entries, each ${entry}.`,
        ]
      : [];

    return [
      ...own,
      ...checkEntryWords(content, item.items, entry, `${label}.`),
    ];
  });
}

function checkSize(
  content: string,
  blocks: readonly MarkdownBlock[],
  entry: string,
) {
  const items = blocks.flatMap((block) => {
    return "items" in block ? block.items : [];
  });

  const words = countWords(content);

  return assemble(
    checkEntryWords(content, items, entry),
    items.length > sectionEntryLimit && [
      `holds ${items.length} entries, over ${sectionEntryLimit}: move each entry only some sub-issues need into the leaves needing it.`,
    ],
    words > sectionWordLimit && [
      `runs ${words} words, over ${sectionWordLimit}: trim its entries' verbosity first, then move each entry only some sub-issues need into the leaves needing it.`,
    ],
  );
}

export function checkEntrySections({
  sections,
}: Pick<ParsedIssueBody, "sections">): IssueFinding[] {
  return sections.flatMap(({ name, content }) => {
    const entry = getOwn(entrySections, name);

    if (entry === undefined || content === "") {
      return [];
    }

    const blocks = listBlocks(content);
    const groups = splitGroups(blocks);

    const sized = checkSize(content, blocks, entry).map((message) => {
      return { rule: "entry-size", message: `**${name}** ${message}` };
    });

    const formatted = groups.flatMap((group, index) => {
      const where = group.heading === undefined
        ? `**${name}**`
        : `**${name}**${chainSeparator}${group.heading}`;

      const messages = [...checkGroup(content, group, entry)];

      if (group.heading !== undefined && !holdsEntry(groups, index)) {
        messages.push(
          `holds no entry: add its entries, each ${entry}, or remove the heading.`,
        );
      } else if (groups.length === 1 && !holdsEntry(groups, index)) {
        messages.push(
          `holds no entry: rewrite it as a list, each item ${entry}.`,
        );
      }

      return messages.map((message) => {
        return { rule: "entry-format", message: `${where} ${message}` };
      });
    });

    return [...formatted, ...sized];
  });
}
