import { agentsFile } from "#metalbrain/instructions/constants";
import { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
import { removeReferenceBlock } from "#metalbrain/instructions/operations/removeReferenceBlock.ts";
import { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";
import type { Filesystem } from "#metalbrain/files";
import type { File } from "#types";

/**
 * Removes the blocks of an instruction file whose reference `isRemoved` accepts,
 * keeping all text around them. A file left without a body is removed, but
 * `AGENTS.md`, which the project owns.
 */
export async function removeFileBlocks(
  filesystem: Filesystem,
  file: File,
  isRemoved: (reference: string) => boolean,
): Promise<void> {
  const content = await filesystem.read(file);

  if (content === undefined) {
    return;
  }

  let remaining: string | undefined = content;

  for (const { reference } of listReferenceBlocks(content)) {
    if (remaining !== undefined && isRemoved(reference)) {
      remaining = removeReferenceBlock(remaining, reference);
    }
  }

  if (remaining === content) {
    return;
  }

  if (remaining !== undefined) {
    await filesystem.write(file, remaining);
  } else if (file === agentsFile) {
    await filesystem.write(file, parseInstruction(content, file).frontmatter);
  } else {
    await filesystem.remove(file);
  }
}
