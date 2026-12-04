import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * The files whose `@reference` markers engrenage fills and migrates: the
 * instruction files.
 */
export function listReferenceFiles({
  filesystem,
  instructionFiles,
}: {
  /**
   * Project filesystem the globs match in.
   */
  filesystem: Filesystem;
  /**
   * Globs of the instruction files, from the `agents` config.
   */
  instructionFiles: Globs;
}): Promise<readonly File[]> {
  return filesystem.glob(instructionFiles);
}
