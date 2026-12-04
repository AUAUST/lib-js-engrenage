import { getOwn } from "@auaust/toolkit/object";

import { listBlocks, type MarkdownBlock } from "#foundation/markdown/index.ts";
import {
  chainSeparator,
  entrySectionLeadLimit,
  entrySections,
  entrySubsectionLeadLimit,
} from "#tools/github/issues/contract/constants.ts";
import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding.ts";
import type { ParsedIssueBody } from "#tools/github/issues/contract/types/ParsedIssueBody.ts";

const subsectionDepth = 3;

interface EntryGroup {
  readonly heading: string | undefined;
  readonly depth: number;
  readonly blocks: MarkdownBlock[];
}

function splitGroups(content: string) {
  const groups: EntryGroup[] = [
    {
      heading: undefined,
      depth: 2,
      blocks: [],
    },
  ];

  for (const block of listBlocks(content)) {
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

    if (group.blocks.some(({ kind }) => kind === "list")) {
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
    if (block.kind === "list") {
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
        `holds a block other than a list, a lead paragraph or a code block: rewrite it as entries, each ${entry}.`,
      );
    }
  }

  return messages;
}

export function checkEntrySections({
  sections,
}: Pick<ParsedIssueBody, "sections">): IssueFinding[] {
  return sections.flatMap(({ name, content }) => {
    const entry = getOwn(entrySections, name);

    if (entry === undefined || content === "") {
      return [];
    }

    const groups = splitGroups(content);

    return groups.flatMap((group, index) => {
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
  });
}
