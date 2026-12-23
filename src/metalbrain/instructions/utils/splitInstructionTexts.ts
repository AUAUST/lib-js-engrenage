import { listInstructionMarkers } from "#metalbrain/instructions/utils/listInstructionMarkers.ts";
import { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";

/**
 * The texts an instruction file's body holds without their markers: what its
 * `@reference` blocks do not hold, then each block with its reference.
 */
export function splitInstructionTexts(
  body: string,
): readonly { reference: string | undefined; text: string }[] {
  const blocks = listReferenceBlocks(body);

  let own = "";
  let position = 0;

  for (const { start, body: held } of blocks) {
    own += body.slice(position, start);
    position = start + held.length;
  }

  own += body.slice(position);

  const markers = new Set(listInstructionMarkers(own).map(({ line }) => line));

  const text = own
    .split("\n")
    .filter((_, index) => !markers.has(index + 1))
    .join("\n");

  return [
    { reference: undefined, text },
    ...blocks.map(({ reference, body: held }) => {
      return { reference, text: held };
    }),
  ];
}
