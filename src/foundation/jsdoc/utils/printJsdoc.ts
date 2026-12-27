import { flatMap, join, map } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import type { JsdocBlock } from "#foundation/jsdoc/types";

export function printJsdoc(block: JsdocBlock): string {
  const descriptionLines = block.description === ""
    ? []
    : split(block.description, "\n");

  const separatorLines = descriptionLines.length > 0 && block.tags.length > 0
    ? [""]
    : [];

  const tagLines = flatMap(block.tags, (tag) => {
    const [first = "", ...rest] = split(tag.text, "\n");

    return [first === "" ? `@${tag.name}` : `@${tag.name} ${first}`, ...rest];
  });

  const bodyLines = map(
    [...descriptionLines, ...separatorLines, ...tagLines],
    (line) => {
      return line === "" ? `${block.indent} *` : `${block.indent} * ${line}`;
    },
  );

  return join([`${block.indent}/**`, ...bodyLines, `${block.indent} */`], "\n");
}
