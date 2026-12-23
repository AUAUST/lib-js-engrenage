import { splitFrontmatter } from "#foundation/markdown";
import { listInstructionMarkers } from "#metalbrain/instructions/utils/listInstructionMarkers.ts";

/**
 * `content` without the blocks of `reference`, each up to its end marker or the
 * next block, nor the blank lines they leave; an end marker the block before
 * still needs stays. `undefined` when no body remains.
 */
export function removeReferenceBlock(
  content: string,
  reference: string,
): string | undefined {
  const markers = listInstructionMarkers(content);

  const lines = content.split("\n");
  const dropped = new Set<number>();

  for (const [position, marker] of markers.entries()) {
    if (marker.directive !== "reference" || marker.args[0] !== reference) {
      continue;
    }

    const previous = markers[position - 1];
    const next = markers[position + 1];

    const isChained = (
      previous !== undefined &&
      previous.directive !== "end" &&
      !dropped.has(previous.line)
    );

    const last = next === undefined
      ? lines.length
      : next.directive === "end" && !isChained
        ? next.line
        : next.line - 1;

    for (let line = marker.line; line <= last; line++) {
      dropped.add(line);
    }
  }

  const kept: string[] = [];

  let isTrimming = false;

  for (const [index, line] of lines.entries()) {
    if (dropped.has(index + 1)) {
      isTrimming = (kept.at(-1) ?? "").trim() === "";

      continue;
    }

    if (isTrimming && line.trim() === "") {
      continue;
    }

    isTrimming = false;

    kept.push(line);
  }

  const remaining = kept.join("\n");

  const split = splitFrontmatter(remaining);

  const body = split.kind === "closed" ? split.body : remaining;

  return body.trim() === "" ? undefined : remaining;
}
