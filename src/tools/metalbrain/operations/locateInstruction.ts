import {
  locateInstruction as locate,
  type InstructionOrigin,
} from "#metalbrain/instructions";
import { isProjectFile } from "#tools/metalbrain/operations/isProjectFile.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * Where the text of the `@reference` block naming `reference` in `file` of
 * `config`'s project comes from.
 */
export async function locateInstruction(
  config: LoadedConfig,
  reference: string,
  file: File,
): Promise<InstructionOrigin> {
  const { root } = config.context;

  const { snippetsDir } = await config.resolve("agents");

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
