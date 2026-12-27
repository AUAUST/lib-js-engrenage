import { map } from "@auaust/toolkit/array";
import { escapeRegExp, raw, split } from "@auaust/toolkit/string";

import type { BlockSyntax } from "#foundation/blocks/types";

/**
 * The marker lines of a content in a block syntax, in order, each with its
 * directive, arguments, 1-based line and offset.
 */
export function listBlockMarkers(
  content: string,
  { open, close }: BlockSyntax,
): {
  directive: string;
  args: readonly string[];
  line: number;
  index: number;
}[] {
  const marker = new RegExp(
    raw`^${escapeRegExp(open)}@([\w-]+)((?: \S+)*)${escapeRegExp(close)}\r?$`,
    "gm",
  );

  return map([...content.matchAll(marker)], (match) => {
    const [, directive = "", argumentList = ""] = match;

    return {
      directive,
      args: split(argumentList, " ").slice(1),
      line: split(content.slice(0, match.index), "\n").length,
      index: match.index,
    };
  });
}
