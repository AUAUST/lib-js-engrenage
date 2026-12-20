import { listInstructionMarkers } from "#metalbrain/instructions/utils/listInstructionMarkers.ts";

/**
 * The `@reference` blocks naming a reference, each with the text from its marker's
 * next line to the next marker and that text's offset; markers in code open none.
 */
export function listReferenceBlocks(
  content: string,
): readonly { reference: string; body: string; start: number }[] {
  const markers = listInstructionMarkers(content);

  const blocks: { reference: string; body: string; start: number }[] = [];

  for (const [position, { directive, args, index }] of markers.entries()) {
    const [reference] = args;

    if (directive !== "reference" || reference === undefined) {
      continue;
    }

    const lineEnd = content.indexOf("\n", index);
    const start = lineEnd === -1 ? content.length : lineEnd + 1;
    const end = markers[position + 1]?.index ?? content.length;

    blocks.push({
      reference,
      body: content.slice(start, end),
      start,
    });
  }

  return blocks;
}
