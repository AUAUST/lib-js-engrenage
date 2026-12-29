import type { TSESTree } from "@typescript-eslint/types";

import { filterMap, findIndex, map, sort } from "@auaust/toolkit/array";
import { split as toolkitSplit } from "@auaust/toolkit/string";

import {
  findCommentLines,
  isJsdocComment,
  parseJsdoc,
  printJsdoc,
  type JsdocBlock,
  type JsdocTag,
} from "#foundation/jsdoc";
import { formatDocTag } from "#tools/prettier/utils/formatDocTag.ts";
import { wrapDescription } from "#tools/prettier/utils/wrapDescription.ts";
import type { TagDeclaration } from "#project/docs";
import type { LayoutConvention, LayoutEdit } from "#tools/prettier/types";

const prefixWidth = " * ".length;

function getColumns(indent: string, tabWidth: number): number {
  return toolkitSplit(indent, "").reduce((columns, character) => {
    return columns + (character === "\t" ? tabWidth : 1);
  }, 0);
}

function printBlock(block: JsdocBlock): string {
  const [tag, ...rest] = block.tags;

  return block.description === "" && tag?.text === "" && rest.length === 0
    ? `${block.indent}/** @${tag.name} */`
    : printJsdoc(block);
}

function getRank(tags: readonly TagDeclaration[], tag: JsdocTag): number {
  const index = findIndex(tags, ({ name }) => name === tag.name);

  return index === -1 ? tags.length : index;
}

const canonicalJsdoc: LayoutConvention = (
  program,
  text,
  { printWidth, tabWidth, tags },
) => {
  const comments: readonly TSESTree.Comment[] = program.comments ?? [];

  return filterMap(comments, (comment): LayoutEdit | undefined => {
    const [start, end] = comment.range;

    const lines = isJsdocComment(text.slice(start, end))
      ? findCommentLines(text, comment.range)
      : undefined;

    if (lines === undefined) {
      return;
    }

    const [lineStart] = lines;
    const source = text.slice(lineStart, end);
    const block = parseJsdoc(source, lineStart);
    const width = printWidth - getColumns(block.indent, tabWidth) - prefixWidth;

    const printed = printBlock({
      ...block,
      description: wrapDescription(block.description, width),
      tags: sort(
        map(block.tags, (tag) => formatDocTag(tags, tag, width)),
        (first, second) => getRank(tags, first) - getRank(tags, second),
      ),
    });

    if (printed === source) {
      return;
    }

    return {
      kind: "replace",
      start: lineStart,
      end,
      text: printed,
    };
  });
};

export default canonicalJsdoc;
