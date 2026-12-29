import { join } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { listBlockMarkers } from "#foundation/blocks/utils/listBlockMarkers.ts";
import { describeThrown } from "#foundation/thrown";
import type {
  BlockFillers,
  BlockMarker,
  BlockSyntax,
} from "#foundation/blocks/types";

type MarkerMode = "keep" | "drop";

function readLine(content: string, index: number): string {
  const end = content.indexOf("\n", index);

  return content.slice(index, end === -1 ? undefined : end);
}

function findFiller(
  { directive, line }: BlockMarker,
  text: string,
  fillers: BlockFillers,
  known: ReadonlySet<string>,
): BlockFillers[string] | undefined {
  const fill = fillers[directive];

  if (fill === undefined && !known.has(directive)) {
    throw new Error(
      `line ${line}: Unknown directive in "${text}"; expected one of @${join([...keys(fillers), "end"], ", @")}`,
    );
  }

  return fill;
}

async function readFilled(
  fill: BlockFillers[string],
  { args, line }: BlockMarker,
  text: string,
  syntax: BlockSyntax,
): Promise<string | undefined> {
  let returned: string | undefined;

  try {
    returned = await fill(...args);
  } catch (error) {
    throw new Error(`line ${line}: ${describeThrown(error)}`, { cause: error });
  }

  const filled = trim(returned);

  if (filled !== undefined && listBlockMarkers(filled, syntax).length > 0) {
    throw new Error(
      `line ${line}: Content of "${text}" contains a block marker`,
    );
  }

  return filled;
}

function renderBlock(
  text: string,
  original: string,
  filled: string | undefined,
  mode: MarkerMode,
  { padding }: BlockSyntax,
): string {
  if (mode === "drop") {
    return filled ?? trim(original);
  }

  return filled === undefined
    ? `${text}${original}`
    : `${text}${padding}${filled}${padding}`;
}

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
    markers?: MarkerMode;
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
  let open = false;

  for (const [index, marker] of markers.entries()) {
    const line = readLine(content, marker.index);

    if (marker.directive === "end") {
      if (!open) {
        throw new Error(`line ${marker.line}: "${line}" closes no block`);
      }

      open = false;

      continue;
    }

    const next = markers[index + 1];
    const fill = findFiller(marker, line, fillers, known);

    if (fill === undefined) {
      // @debt a stray `@end` right after a line marker passes as closing it, as `known` does not say which names open a block
      open ||= next?.directive === "end";

      continue;
    }

    if (next === undefined || (mode === "drop" && next.directive !== "end")) {
      throw new Error(
        `line ${marker.line}: Missing "@end" marker after "${line}"`,
      );
    }

    const filled = await readFilled(fill, marker, line, syntax);

    const original = content.slice(marker.index + line.length, next.index);

    result += `${content.slice(cursor, marker.index)}${renderBlock(line, original, filled, mode, syntax)}`;

    cursor = mode === "drop"
      ? next.index + readLine(content, next.index).length
      : next.index;

    open = true;
  }

  return result + content.slice(cursor);
}
