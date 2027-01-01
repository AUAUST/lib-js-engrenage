import { findIndex, map, sort } from "@auaust/toolkit/array";

import { printJsdoc, type JsdocBlock, type JsdocTag } from "#foundation/jsdoc";
import { formatDocTag } from "#tools/prettier/utils/formatDocTag.ts";
import { wrapDescription } from "#tools/prettier/utils/wrapDescription.ts";
import type { TagDeclaration } from "#project/docs";

const prefixWidth = " * ".length;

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

export function printCanonicalJsdoc(
  block: JsdocBlock,
  tags: readonly TagDeclaration[],
  availableWidth: number,
): string {
  const width = availableWidth - prefixWidth;

  return printBlock({
    ...block,
    description: wrapDescription(block.description, width),
    tags: sort(
      map(block.tags, (tag) => formatDocTag(tags, tag, width)),
      (first, second) => getRank(tags, first) - getRank(tags, second),
    ),
  });
}
