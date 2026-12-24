import { isProjectFile } from "#metalbrain/commands/operations/isProjectFile.ts";
import {
  locateInstruction as locate,
  type InstructionOrigin,
} from "#metalbrain/instructions";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { File } from "#types";

/**
 * Where the text of the `@reference` block naming `reference` in `file` of
 * `source`'s project comes from.
 */
export async function locateInstruction(
  source: ProjectSource,
  reference: string,
  file: File,
): Promise<InstructionOrigin> {
  const { root } = source;

  const { snippetsDir } = await source.loadAgents();

  return locate(
    {
      root,
      snippetsDir,
      async isOwned(source) {
        return isProjectFile(root, source);
      },
    },
    reference,
    file,
  );
}
