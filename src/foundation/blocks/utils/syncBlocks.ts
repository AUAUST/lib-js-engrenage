import { join } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { listBlockMarkers } from "#foundation/blocks/utils/listBlockMarkers.ts";
import { describeThrown } from "#foundation/thrown";
import type { BlockFillers, BlockSyntax } from "#foundation/blocks/types";

/**
 * Replaces each block's content with what its directive's filler returns, keeping
 * it when the filler returns `undefined`.
 *
 * @throws Naming the marker's line, on an unknown directive, an unclosed block,
 * a stray `@end`, a filler failure or filled content holding a marker.
 */
export async function syncBlocks(
  content: string,
  syntax: BlockSyntax,
  fillers: BlockFillers,
  {
    markers: mode = "keep",
    known = new Set(),
  }: {
    /**
     * Whether markers stay around each block, or are removed, leaving
     * only its content.
     */
    markers?: "keep" | "drop";
    /**
     * Directives another pass fills, whose blocks are left as they are, and line
     * markers, which open none.
     */
    known?: ReadonlySet<string>;
  } = {},
): Promise<string> {
  const markers = listBlockMarkers(content, syntax);

  let result = "";
  let cursor = 0;
  let open: "filled" | "kept" | undefined;

  for (const [index, match] of markers.entries()) {
    const { directive, args } = match;

    const lineEnd = content.indexOf("\n", match.index);

    const line = content.slice(
      match.index,
      lineEnd === -1 ? undefined : lineEnd,
    );

    const at = `line ${match.line}: `;

    if (directive === "end") {
      if (open === undefined) {
        throw new Error(`${at}"${line}" closes no block`);
      }

      if (mode === "drop" && open === "filled") {
        cursor = match.index + line.length;
      }

      open = undefined;

      continue;
    }

    const next = markers[index + 1];

    const fill = fillers[directive];

    if (fill === undefined && known.has(directive)) {
      // @debt a stray `@end` right after a line marker passes as closing it, as `known` does not say which names open a block
      if (next?.directive === "end") {
        open ??= "kept";
      }

      continue;
    }

    if (fill === undefined) {
      throw new Error(
        `${at}Unknown directive in "${line}"; expected one of @${join([...keys(fillers), "end"], ", @")}`,
      );
    }

    if (next === undefined || (mode === "drop" && next.directive !== "end")) {
      throw new Error(`${at}Missing "@end" marker after "${line}"`);
    }

    let returned: string | undefined;

    try {
      returned = await fill(...args);
    } catch (error) {
      const message = describeThrown(error);

      throw new Error(`${at}${message}`, { cause: error });
    }

    const blockStart = match.index + line.length;

    const filled = trim(returned);

    open = "filled";

    if (filled === undefined) {
      if (mode === "drop") {
        result += `${content.slice(cursor, match.index)}${trim(content.slice(blockStart, next.index))}`;

        cursor = next.index;
      }

      continue;
    }

    if (listBlockMarkers(filled, syntax).length > 0) {
      throw new Error(`${at}Content of "${line}" contains a block marker`);
    }

    result += mode === "drop"
      ? `${content.slice(cursor, match.index)}${filled}`
      : `${content.slice(cursor, blockStart)}${syntax.padding}${filled}${syntax.padding}`;

    cursor = next.index;
  }

  return result + content.slice(cursor);
}
