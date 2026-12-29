import { map } from "@auaust/toolkit/array";
import { escapeRegExp, raw, split } from "@auaust/toolkit/string";

import type { BlockMarker, BlockSyntax } from "#foundation/blocks/types";

/**
 * The marker lines of a content in a block syntax, in order.
 */
export function listBlockMarkers(
  content: string,
  { open, close }: BlockSyntax,
): BlockMarker[] {
  const marker = new RegExp(
    raw`^${escapeRegExp(open)}@([\w-]+)((?: \S+)*)${escapeRegExp(close)}\r?$`,
    "gm",
  );

  return map([...content.matchAll(marker)], (match) => {
    const [text, directive = "", argumentList = ""] = match;

    return {
      text,
      directive,
      args: split(argumentList, " ").slice(1),
      line: split(content.slice(0, match.index), "\n").length,
      index: match.index,
    };
  });
}
