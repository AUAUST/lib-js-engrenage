import { assemble } from "@auaust/toolkit/array";

import { rulesDirectory } from "#metalbrain/instructions/constants";
import { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

/**
 * Each reference the blocks of the installed rule files name, with the files
 * holding its blocks.
 */
export async function getRuleReferences({
  filesystem,
}: {
  /**
   * Project filesystem the rule files are read from.
   */
  filesystem: Filesystem;
}): Promise<ReadonlyMap<string, readonly File[]>> {
  const references = new Map<string, File[]>();

  for (const file of await filesystem.glob(`${rulesDirectory}/**/*.md`)) {
    const content = (await filesystem.read(file)) ?? "";

    for (const { reference } of listReferenceBlocks(content)) {
      references.set(reference, assemble(references.get(reference), [file]));
    }
  }

  return references;
}
